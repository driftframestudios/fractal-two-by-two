import assert from 'node:assert/strict'
import {spawn, spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {existsSync, mkdirSync, readdirSync, readFileSync} from 'node:fs'
import {request} from 'node:http'
import {join, resolve} from 'node:path'
import {createInterface} from 'node:readline'
import {chromium} from 'playwright-core'
import {createDecisionStore} from '../src/decision/store.ts'
import {checkStaticEntry} from './check-entry.mjs'
import {packageHost} from './package-host.mjs'

const [output,priorRef,currentRef = 'HEAD'] = process.argv.slice(2)
if (!output || !priorRef) throw new Error('Usage: node tools/prove-host-release.mjs NEW_PROOF_DIRECTORY PRIOR_REVISION [REVISION]')
if (process.env.DB_HOST !== '127.0.0.1' || !/^adjustable_[a-z0-9_]+_proof$/.test(process.env.DB_NAME || '')) {
  throw new Error('Use a disposable, initialized MySQL proof database on loopback.')
}

const proof = resolve(output)
mkdirSync(proof)
const latestDirectory = join(proof,'latest')
const priorDirectory = join(proof,'previous')
const latest = packageHost(latestDirectory,currentRef)
const prior = packageHost(priorDirectory,priorRef)
assert.notEqual(latest.revision,prior.revision,'Use two tracked revisions for redeploy and rollback')
const origin = 'https://release-proof.test'

function fromEnvironment(...names) {
  return Object.fromEntries(names.filter(name => process.env[name] !== undefined).map(name => [name,process.env[name]]))
}

const tooling = fromEnvironment('PATH','HOME','USERPROFILE','SystemRoot','TMPDIR','TMP','TEMP','LANG','LC_ALL')
const buildEnvironment = {
  ...tooling,
  ...fromEnvironment('CI','NPM_CONFIG_CACHE','npm_config_cache','NPM_CONFIG_REGISTRY',
    'NODE_EXTRA_CA_CERTS','SSL_CERT_FILE','HTTP_PROXY','HTTPS_PROXY','NO_PROXY','http_proxy','https_proxy','no_proxy'),
  NODE_ENV:'production'
}
const hostedEnvironment = {
  ...tooling,
  ...fromEnvironment('DB_HOST','DB_PORT','DB_NAME','DB_USER','DB_PASSWORD'),
  HOST:'127.0.0.1',PORT:'0',NODE_ENV:'production'
}

function run(binary,args,cwd,env = tooling) {
  const child = spawnSync(binary,args,{cwd,stdio:'inherit',env})
  if (child.error) throw child.error
  if (child.status !== 0) throw new Error(binary+' '+args[0]+' failed on the clean extraction.')
}

function extract(directory, manifest, variant, destination) {
  const artifact = manifest.artifacts.find(item => item.variant === variant)
  const archive = join(directory,artifact.name)
  const sha = createHash('sha256').update(readFileSync(archive)).digest('hex')
  assert.equal(sha,artifact.sha256)
  const path = join(proof,destination)
  mkdirSync(path)
  run('unzip',['-q',archive,'-d',path],path)
  const host = JSON.parse(readFileSync(join(path,'.airo/config.json'),'utf8'))
  const pkg = JSON.parse(readFileSync(join(path,'package.json'),'utf8'))
  const entry = variant === 'setup' ? 'server/setup.mjs' : 'server/index.mjs'
  assert.equal(pkg.main,entry)
  assert.equal(pkg.scripts.start,'node '+entry)
  assert.equal(host.serveCommand,'NODE_ENV=production node '+entry)
  assert.equal(host.serveCommand,artifact.serve)
  assert.equal(existsSync(join(path,'server/setup-schema.mjs')),variant === 'setup')
  return {path,artifact,entry}
}

function build(artifact) {
  run('npm',['ci','--omit=dev','--no-audit','--no-fund'],artifact.path,buildEnvironment)
  run('npm',['run','build'],artifact.path,buildEnvironment)
}

async function start(artifact,env = hostedEnvironment) {
  const child = spawn(process.execPath,[artifact.entry],{cwd:artifact.path,env,stdio:['ignore','pipe','inherit']})
  const lines = createInterface({input:child.stdout})
  const matching = new Promise((resolve,reject) => {
    const timer = setTimeout(() => reject(new Error('The packaged Node process did not report its bound port.')),15000)
    child.once('error',reject)
    child.once('exit',(code) => {clearTimeout(timer);reject(new Error('Packaged Node startup ended with '+code))})
    lines.on('line',line => {
      console.log(line)
      const match = line.match(/listening on port (\d+)$/)
      if (match) { clearTimeout(timer);resolve(Number(match[1])) }
    })
  })
  try {
    return {child,port:await matching}
  } catch (error) {
    child.kill()
    throw error
  }
}

async function stop(running) {
  if (!running || running.child.exitCode !== null || running.child.signalCode !== null) return
  const done = once(running.child,'exit')
  running.child.kill()
  await done
}

function workspace(port,operationName,{cookie,variables}={}) {
  return new Promise((resolve,reject) => {
    const receive = request({
      hostname:'127.0.0.1',port,path:'/api/workspace',method:'POST',
      headers:{
        Host:new URL(origin).host,Origin:origin,'Content-Type':'application/json','X-Adjustable-Workspace':'1',
        ...(cookie ? {Cookie:cookie} : {})
      }
    },response => {
      const chunks = []
      response.on('data',chunk => chunks.push(chunk))
      response.on('error',reject)
      response.on('end',() => {
        try {
          assert.equal(response.statusCode,200)
          const result = JSON.parse(Buffer.concat(chunks).toString())
          assert.ok(result.data?.workspace,JSON.stringify(result.errors))
          resolve({workspace:result.data.workspace,cookie:response.headers['set-cookie']?.[0]?.split(';',1)[0]})
        } catch (error) {reject(error)}
      })
    })
    receive.on('error',reject)
    receive.end(JSON.stringify({operationName,variables}))
  })
}

function fixture() {
  const decision = createDecisionStore()
  const changed = decision.commit([
    {type:'browse',area:'model'},
    {type:'reorder',axis:'cols'},
    {type:'visit',outcome:'group'},
    {type:'select',outcome:'join'},
    {type:'work',work:{rate:100,pace:16,monthly:10000}}
  ])
  assert.equal(changed.ok,true)
  const link = decision.shareHash(true)
  assert.equal(link.ok,true)
  return {hash:link.value,scenario:decision.exportScenario({includeMemory:true})}
}

async function releaseInfo(port) {
  const response = await fetch(`http://127.0.0.1:${port}/release.json`)
  assert.equal(response.status,200)
  return response.json()
}

const endpoint = '**/api/workspace'
const afterResponse = async response => {
  await response.finished()
  await response.request().frame().page().evaluate(() =>
    new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function openStorage(page) {
  await page.getByRole('button',{name:'Rules and sharing'}).first().click()
  await page.getByText('Save for this browser',{exact:true}).click()
}

async function closeStorage(page) {
  await page.locator('#production-tools').getByRole('button',{name:'Close',exact:true}).first().click()
  await page.locator('#hosted-workspace-heading').waitFor({state:'detached'})
}

async function dismissPendingLoad(page, scenario) {
  const workspaceCall = request => request.url().endsWith('/api/workspace') &&
    request.postDataJSON()?.operationName === 'Load'
  let deliver
  const held = new Promise(resolve => { deliver = resolve })
  await page.route(endpoint,async route => {
    const load = workspaceCall(route.request())
    if (load) await held
    await route.fulfill({json:{data:{workspace:{
      kind:load ? 'loaded' : 'ready',revision:1,receiptRevision:null,
      expiresAt:new Date(Date.now()+3600000).toISOString(),scenario:load ? scenario : null
    }}}})
  })
  await openStorage(page)
  const started = page.waitForRequest(workspaceCall)
  await page.getByRole('button',{name:'Open saved decision'}).click()
  await started
  await closeStorage(page)
  const received = page.waitForResponse(response => workspaceCall(response.request()))
  deliver()
  await afterResponse(await received)
  assert.equal(await page.locator('.rig [aria-pressed=true][data-square]').getAttribute('data-square'),'group')
  await page.unroute(endpoint)
}

async function keepSaveRetry(page,{sameCommand}) {
  let first, second, finishFirst, interruptSecond
  const heldFirst = new Promise(resolve => {finishFirst = resolve})
  const heldSecond = new Promise(resolve => {interruptSecond = resolve})
  const operations = request => request.url().endsWith('/api/workspace') ? request.postDataJSON() : undefined
  const savedAt = (kind,revision,receiptRevision = revision) => ({json:{data:{workspace:{
    kind,revision,receiptRevision:kind==='ready' ? null : receiptRevision,
    expiresAt:new Date(Date.now()+3600000).toISOString(),scenario:null
  }}}})
  await page.route(endpoint,async route => {
    const {operationName,variables} = operations(route.request())
    if (operationName === 'Status') return route.fulfill(savedAt('ready',second && sameCommand ? 2 : first ? 1 : 0))
    assert.equal(operationName,'Save')
    if (!first) {
      first = variables
      await heldFirst
      return route.fulfill(savedAt('saved',1))
    }
    if (!sameCommand && variables.expectedRevision === 0) {
      assert.deepEqual(variables,first)
      return route.fulfill(savedAt('replayed',1))
    }
    if (!second) {
      second = variables
      if (sameCommand) assert.deepEqual(second,first)
      else {
        assert.equal(second.expectedRevision,1)
        assert.notEqual(second.commandId,first.commandId)
      }
      await heldSecond
      if (sameCommand) return route.fulfill(savedAt('saved',0,null))
      return route.abort()
    }
    assert.deepEqual(variables,second,'Retry preserves the interrupted command and its scenario')
    return route.fulfill(sameCommand ? savedAt('replayed',2,1) : savedAt('saved',2))
  })

  await openStorage(page)
  const save = page.getByRole('button',{name:'Save current decision'})
  const retry = page.getByRole('button',{name:'Retry the same save'})
  const original = page.waitForRequest(request => operations(request)?.variables?.expectedRevision === 0)
  await save.click()
  const firstRequest = await original
  await closeStorage(page)
  await openStorage(page)
  const revision = sameCommand ? 0 : 1
  const next = page.waitForRequest(request => operations(request)?.variables?.expectedRevision === revision)
  await retry.click()
  if (!sameCommand) {
    await page.getByRole('status').filter({hasText:'The earlier save succeeded.'}).waitFor()
    await save.click()
  }
  await next
  const received = page.waitForResponse(response => response.request() === firstRequest)
  finishFirst()
  await afterResponse(await received)
  interruptSecond()
  await page.getByRole('alert').filter({hasText:'The save result is uncertain.'}).waitFor()
  await retry.click()
  const confirmed = sameCommand ? 'A newer decision remains in storage.' : 'Your decision was saved.'
  await page.getByRole('status').filter({hasText:confirmed}).waitFor()
  if (sameCommand) {
    await closeStorage(page)
    await openStorage(page)
    await page.getByRole('alert').filter({hasText:'A newer decision is saved'}).waitFor()
    assert.ok(await save.isDisabled())
  }
  await closeStorage(page)
  await page.unroute(endpoint)
}

const setup = extract(latestDirectory,latest,'setup','extracted-setup')
const forward = extract(latestDirectory,latest,'ordinary','extracted-latest')
const previous = extract(priorDirectory,prior,'ordinary','extracted-previous')
assert.equal(previous.artifact.schema,forward.artifact.schema,'Confirm schema compatibility for app rollback')
for (const artifact of [setup,previous,forward]) build(artifact)

// A returning browser can reuse any cached script or stylesheet, including the two lazy loaders.
const oldAssets = join(previous.path,'dist','assets')
const newAssets = join(forward.path,'dist','assets')
for (const name of readdirSync(newAssets)) {
  if (!/\.(js|css)$/.test(name) || !existsSync(join(oldAssets,name))) continue
  assert.ok(readFileSync(join(oldAssets,name)).equals(readFileSync(join(newAssets,name))),
    'A returning visitor could load an earlier version of /assets/'+name+'. Give the changed file a new URL.')
}

const decision = fixture()
let running
try {
  running = await start(setup)
  assert.equal((await releaseInfo(running.port)).revision,latest.revision)
  const opened = await workspace(running.port,'Start')
  assert.equal(opened.workspace.kind,'ready')
  const cookie = opened.cookie
  assert.match(cookie,/^__Host-adjustable-workspace=/)
  const saved = await workspace(running.port,'Save',{cookie,variables:{
    commandId:'ordinary-redeploy-proof',expectedRevision:0,scenario:decision.scenario
  }})
  assert.equal(saved.workspace.kind,'saved')

  await stop(running)
  running = await start(forward)
  assert.equal((await releaseInfo(running.port)).revision,latest.revision)
  const reloaded = (await workspace(running.port,'Load',{cookie})).workspace
  assert.equal(reloaded.revision,1)
  assert.equal(JSON.parse(reloaded.scenario).assumptions.work.pace,16)
  assert.equal(JSON.parse(reloaded.scenario).face.choice,'join')
  console.log('The ordinary ZIP reopened the decision saved during setup using the same managed MySQL account.')

  await stop(running)
  running = await start(forward)
  assert.equal((await workspace(running.port,'Load',{cookie})).workspace.scenario,reloaded.scenario)

  const browser = await chromium.launch({
    env:{...tooling,...fromEnvironment('XDG_RUNTIME_DIR','DISPLAY','WAYLAND_DISPLAY','LD_LIBRARY_PATH')},
    ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  })
  try {
    const url = new URL(`http://127.0.0.1:${running.port}/`)
    const newcomer = await browser.newPage({reducedMotion:'reduce'})
    newcomer.setDefaultTimeout(8000)
    await newcomer.goto(new URL(decision.hash,url).href)
    await newcomer.locator('.rig [data-square=join][aria-pressed=true]').waitFor()
    await newcomer.getByRole('button',{name:'Back to Models'}).click()
    assert.equal(await newcomer.locator('.rig [data-square=group][aria-pressed=true]').getAttribute('data-square'),'group')
    await dismissPendingLoad(newcomer,decision.scenario)
    await keepSaveRetry(newcomer,{sameCommand:false})
    await keepSaveRetry(newcomer,{sameCommand:true})
    await checkStaticEntry(browser,url)

    // The optional check uses this ZIP’s script policy and keeps the visitor's link shareable.
    await newcomer.bringToFront()
    await newcomer.setViewportSize({width:390,height:844})
    await newcomer.goto(new URL('?check=phone',url).href)
    await newcomer.locator('.rig [data-square=review]').waitFor()
    await newcomer.waitForFunction(()=>!location.search && document.querySelector('.view-route-notice'))
    await newcomer.locator('.navigator [data-do=next]').click()
    await newcomer.locator('#phone-check summary').click()
    await newcomer.waitForFunction(()=>/3D choice estimate · \d+ ms/.test(document.querySelector('#phone-result').value))
    const report = await newcomer.locator('#phone-result').inputValue()
    assert.ok(report.includes(latest.revision.slice(0,12)))
    assert.match(report,/First control input delay · \d+ ms/)
    assert.doesNotMatch(report,/#scenario=|https?:/)
    assert.equal(new URL(newcomer.url()).searchParams.has('check'),false)
  } finally {await browser.close()}

  await stop(running)
  // The original ordinary ZIP required an explicit origin. Both new ZIPs use the browser request.
  running = await start(previous,{...hostedEnvironment,APP_ORIGIN:origin})
  assert.equal((await releaseInfo(running.port)).revision,prior.revision)
  const rolledBack = (await workspace(running.port,'Load',{cookie})).workspace
  assert.equal(rolledBack.scenario,reloaded.scenario)
  assert.equal(rolledBack.revision,reloaded.revision)
  await stop(running)
  running = await start(forward)
  assert.equal((await workspace(running.port,'Load',{cookie})).workspace.scenario,reloaded.scenario)
  const reset = await workspace(running.port,'Reset',{cookie})
  assert.equal(reset.workspace.kind,'reset')
  console.log(`Clean GoDaddy ZIPs passed setup, ordinary redeploy and rollback from ${latest.revision} to ${prior.revision} on schema ${forward.artifact.schema}.`)
} finally {await stop(running)}
