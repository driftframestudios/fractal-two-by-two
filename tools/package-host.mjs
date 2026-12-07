import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const repository = fileURLToPath(new URL('../',import.meta.url))
const limit = 100_000_000
const setupOnly = new Set(['server/setup.mjs','server/setup-schema.mjs'])
const sourcePaths = [
  '.airo/config.json','.nvmrc','LICENSE','package.json','package-lock.json','tsconfig.json',
  'vite.config.ts','src','study','server','tools/prepare-identity.mjs'
]

function run(command,args,{cwd, input}={}) {
  const result = spawnSync(command,args,{
    cwd, input, env:{PATH:process.env.PATH,TZ:'UTC'}, maxBuffer:limit, encoding:null
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(command + ' ' + args[0] + ' stopped. ' + result.stderr.toString().trim())
  }
  return result.stdout
}

const git = (...args) => run('git',args,{cwd:repository})
function sourceAt(ref) {
  const revision = git('rev-parse','--verify','--end-of-options',ref+'^{commit}').toString().trim()
  const timestamp = Number(git('show','-s','--format=%ct',revision).toString())
  const entries = git('ls-tree','-rz','--full-tree',revision,'--',...sourcePaths).toString().split('\0').filter(Boolean)
  const paths = []
  for (const entry of entries) {
    const [info,path] = entry.split('\t')
    if (!/^(100644|100755) blob /.test(info) || !/^[\w./-]+$/.test(path) ||
        path.split('/').some(part => part.startsWith('.') && part !== '.airo' && part !== '.nvmrc')) {
      throw new Error('Inspect the tracked release input ' + path)
    }
    if (!/\.test\.[^.]+$/.test(path)) paths.push(path)
  }
  const required = [
    '.airo/config.json','.nvmrc','LICENSE','package.json','package-lock.json','tsconfig.json',
    'src/production/main.tsx','src/investment/contract.mjs','study/index.html','study/learn.html','server/index.mjs',
    'server/workspace-store.mjs','tools/prepare-identity.mjs',...setupOnly
  ]
  for (const path of required) {
    if (!paths.includes(path)) throw new Error('The tracked release is missing ' + path)
  }
  return {revision,timestamp,paths:paths.sort()}
}

const writeJson = (file,value) => writeFileSync(file,JSON.stringify(value,null,2)+'\n')
const readJson = file => JSON.parse(readFileSync(file,'utf8'))

function packageVariant({revision,timestamp,paths}, output, variant) {
  const stage = mkdtempSync(join(tmpdir(),'adjustable-package-'))
  try {
    const files = paths.filter(file => variant === 'setup' || !setupOnly.has(file))
    const archive = git('archive','--format=tar',revision,'--',...files)
    run('tar',['-xf','-'],{cwd:stage,input:archive})
    const serve = readJson(join(stage,'.airo/config.json'))
    const pkg = readJson(join(stage,'package.json'))
    const node = readFileSync(join(stage,'.nvmrc'),'utf8').trim()
    if (pkg.engines.node !== node || pkg.packageManager !== 'npm@'+pkg.engines.npm) {
      throw new Error('Align the pinned Node and npm versions before packaging.')
    }
    const store = readFileSync(join(stage,'server/workspace-store.mjs'),'utf8')
    const schema = Number(store.match(/^export const WORKSPACE_SCHEMA = (\d+)$/m)?.[1])
    if (!Number.isSafeInteger(schema) || schema < 1) throw new Error('Record the release workspace schema.')
    if (variant === 'setup') {
      pkg.main = 'server/setup.mjs'
      pkg.scripts.start = 'node server/setup.mjs'
      serve.serveCommand = 'NODE_ENV=production node server/setup.mjs'
      writeJson(join(stage,'package.json'),pkg)
      writeJson(join(stage,'.airo/config.json'),serve)
    }
    writeJson(join(stage,'release.json'),{revision,schema})
    files.push('release.json')
    files.sort()
    for (const file of files) utimesSync(join(stage,file),timestamp,timestamp)

    const name = `adjustable-2x2-${revision.slice(0,12)}-${variant}.zip`
    const target = join(output,name)
    run('zip',['-q','-X','-MM',target,'-@'],{cwd:stage,input:files.join('\n')+'\n'})
    const bytes = statSync(target).size
    if (bytes >= limit) throw new Error('The source archive exceeds the adopted upload limit.')
    const sha256 = createHash('sha256').update(readFileSync(target)).digest('hex')
    return {
      name,variant,bytes,sha256,schema,node,packageManager:pkg.packageManager,install:'npm ci --omit=dev',
      build:serve.buildCommand,serve:serve.serveCommand,port:'PORT',files
    }
  } finally {rmSync(stage,{recursive:true,force:true})}
}

export function packageHost(outputDirectory, ref = 'HEAD') {
  const source = sourceAt(ref)
  const output = resolve(outputDirectory)
  mkdirSync(output)
  try {
    const artifacts = ['ordinary','setup'].map(variant => packageVariant(source,output,variant))
    writeJson(join(output,'MANIFEST.json'),{revision:source.revision,artifacts})
    writeFileSync(join(output,'SHA256SUMS'),artifacts.map(artifact => artifact.sha256+'  '+artifact.name).join('\n')+'\n')
    return {revision:source.revision,artifacts}
  } catch (error) {
    rmSync(output,{recursive:true,force:true})
    throw error
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output,ref,...extra] = process.argv.slice(2)
  if (!output || extra.length) throw new Error('Usage: node tools/package-host.mjs NEW_OUTPUT_DIRECTORY [REVISION]')
  const {revision,artifacts} = packageHost(output,ref)
  for (const artifact of artifacts) console.log(`${revision} ${artifact.name} ${artifact.bytes} bytes ${artifact.sha256}`)
}
