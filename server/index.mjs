import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import * as investment from '../src/investment/contract.mjs'
import {site} from '../study/identity.mjs'
import {databaseOptions, workspacePool} from './db-config.mjs'
import {listen} from './listen.mjs'
import {staticSite} from './static.mjs'
import {trustedOrigin, workspaceHttp, workspacePath} from './workspace-http.mjs'
import {WORKSPACE_SCHEMA, workspaceStore} from './workspace-store.mjs'

const root = new URL('../dist/',import.meta.url)
const releaseInfo = new URL('../release.json',import.meta.url)

const scenarioOptions = {investment:{
  initial:investment.initialInvestment, decode:investment.decodeInvestment,
  acceptRack:investment.acceptRack, validatePair:investment.validatePair
}}

export async function startProduction({env = process.env, clock, assets = root} = {}) {
  const release = existsSync(releaseInfo)
    ? JSON.parse(await readFile(releaseInfo,'utf8')) : {revision:'local',schema:WORKSPACE_SCHEMA}
  const serve = await staticSite(assets,release)
  const options = databaseOptions(env)
  const pool = options && workspacePool(options)
  const store = pool && workspaceStore(pool,{clock})
  const origin = trustedOrigin(env.APP_ORIGIN)
  const workspace = workspaceHttp({
    origin,store,scenarioOptions,
    onDatabaseError:code => console.error('Workspace storage:',code)
  })
  try {
    const server = await listen((request,response) => {
      const target = request.url || '/'
      const pathname = target.split('?',1)[0]
      const result = pathname === workspacePath && !target.includes('?')
        ? workspace(request,response) : serve(pathname,request,response)
      void result.catch(() => {
        if (response.headersSent) response.destroy()
        else response.writeHead(500,{'Cache-Control':'no-store'}).end()
      })
    },env)
    if (pool) server.on('close',() => {void pool.end()})
    return server
  } catch (error) {
    if (pool) await pool.end()
    throw error
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startProduction()
  console.log(site.title + ' listening on port ' + server.address().port)
}
