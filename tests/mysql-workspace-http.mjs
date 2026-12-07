import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {request as httpRequest} from 'node:http'
import test from 'node:test'
import {createDecisionStore} from '../src/decision/store.ts'
import {initialInvestment} from '../src/investment/contract.mjs'
import {databaseOptions, setupConnection, workspacePool} from '../server/db-config.mjs'
import {startProduction} from '../server/index.mjs'
import {installWorkspaceSchema} from '../server/setup-schema.mjs'
import {requestLimit, workspacePath} from '../server/workspace-http.mjs'
import {workspaceStore, WORKSPACE_TTL} from '../server/workspace-store.mjs'

const origin = 'https://workspace.test'
const host = new URL(origin).host
const initialTime = Date.UTC(2026,11,7,18)
const env = {...process.env,APP_ORIGIN:origin,HOST:'127.0.0.1',PORT:'0'}
const setup = databaseOptions(env,true)

function send(server, operationName, {variables,cookie,headers={},dropReply=false,body}={}) {
  const payload = body ?? JSON.stringify({operationName,variables})
  return new Promise((resolve,reject) => {
    const request = httpRequest({
      host:'127.0.0.1',port:server.address().port,path:workspacePath,method:'POST',
      headers:{
        Host:host, Origin:origin,'Content-Type':'application/json','X-Adjustable-Workspace':'1',
        ...(cookie ? {Cookie:cookie} : {}),...headers
      }
    },response => {
      if (dropReply) {
        response.destroy()
        resolve({status:response.statusCode})
        return
      }
      const chunks = []
      response.on('data',chunk => chunks.push(chunk))
      response.on('error',reject)
      response.on('end',() => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString())
          resolve({status:response.statusCode,headers:response.headers,workspace:body.data?.workspace,errors:body.errors})
        } catch (error) {reject(error)}
      })
    })
    request.on('error',reject)
    request.end(payload)
  })
}

async function stop(server) {
  if (!server?.listening) return
  const closed = once(server,'close')
  server.close()
  await closed
}

function scenario(pace) {
  const decision = createDecisionStore()
  const change = decision.dispatch({type:'work',work:{rate:100,pace,monthly:10000}})
  assert.equal(change.ok,true)
  return decision.exportScenario({includeMemory:true})
}

function cookieOf(response) {
  assert.equal(response.status,200)
  const cookie = response.headers['set-cookie']?.[0]
  assert.match(cookie,/^__Host-adjustable-workspace=[A-Za-z0-9_-]{43}; Path=\/; HttpOnly; SameSite=Strict; Secure; Expires=/)
  return cookie.split(';',1)[0]
}

test('The receiving HTTP app saves, retries, and recovers work on a disposable MySQL server',async () => {
  assert.equal(env.DB_HOST,'127.0.0.1')
  assert.match(env.DB_NAME,/^adjustable_[a-z0-9_]+_proof$/)
  assert.ok(setup && databaseOptions(env) && env.DB_ADMIN_PASSWORD)
  assert.match(env.DB_USER,/^adjustable_[a-z0-9_]+$/)
  assert.match(env.DB_PASSWORD,/^[A-Za-z0-9_-]{12,}$/)
  const admin = await setupConnection({...setup,user:'root',password:env.DB_ADMIN_PASSWORD})
  const proof = workspacePool(databaseOptions(env))
  let server, alternate, now = initialTime
  const start = config => startProduction({env:{...env,...config},clock:() => now})
  try {
    const [[engine]] = await admin.query('SELECT VERSION() AS version')
    assert.match(engine.version,/^8\.4\./)
    console.log('Disposable MySQL',engine.version)

    // Represent an interrupted installation after its first DDL autocommit.
    await admin.query(`CREATE TABLE adjustable_workspace_schema (
      id TINYINT UNSIGNED PRIMARY KEY, version INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB`)
    await installWorkspaceSchema(setup)
    await admin.query('CREATE USER ?@\'%\' IDENTIFIED BY ?',[env.DB_USER,env.DB_PASSWORD])
    const account = admin.escape(env.DB_USER) + "@'%'"
    const schema = admin.escapeId(env.DB_NAME)
    await admin.query(`GRANT SELECT ON ${schema}.adjustable_workspace_schema TO ${account}`)
    await admin.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${schema}.adjustable_workspaces TO ${account}`)
    await admin.query(`GRANT SELECT, INSERT ON ${schema}.adjustable_workspace_receipts TO ${account}`)
    await assert.rejects(proof.query('CREATE TABLE unwanted_table (id INT)'),{code:'ER_TABLEACCESS_DENIED_ERROR'})

    const opening = server = await start()
    const startResponse = await send(opening,'Start')
    const cookie = cookieOf(startResponse)
    const expiry = new Date(initialTime + WORKSPACE_TTL).toISOString()
    assert.equal(startResponse.workspace.expiresAt,expiry)
    assert.equal(startResponse.headers['cache-control'],'no-store')
    assert.equal((await send(server,'Load')).workspace.kind,'none')
    assert.equal((await send(server,'Load',{cookie,headers:{Origin:'https://another.test'}})).status,403)
    assert.equal((await send(server,'Save',{cookie,headers:{'Content-Length':requestLimit+1},body:''})).status,413)
    assert.equal((await send(server,'Status',{cookie,body:'{"operationName":"Status","query":"{ status { kind } }"}'})).status,400)

    const first = {commandId:'proof-first-saved-0001',expectedRevision:0,scenario:scenario(16)}
    assert.equal((await send(server,'Save',{cookie,variables:{...first,scenario:'{}'}})).status,422)
    const mismatched = JSON.parse(first.scenario)
    mismatched.assumptions.investment = initialInvestment()
    mismatched.assumptions.investment.operating.incoming = 20000
    assert.equal((await send(server,'Save',{cookie,variables:{
      ...first,scenario:JSON.stringify(mismatched)
    }})).status,422,'The server keeps the accepted review count paired with the incoming workload')
    assert.equal((await send(server,'Save',{cookie,variables:first,dropReply:true})).status,200)
    assert.equal((await send(server,'Status',{cookie})).workspace.revision,1)
    const recovered = (await send(server,'Save',{cookie,variables:first})).workspace
    assert.deepEqual([recovered.kind,recovered.receiptRevision,recovered.revision],['replayed',1,1])
    const next = {commandId:'proof-next-saved-00002',expectedRevision:1,scenario:scenario(18)}
    const updated = (await send(server,'Save',{cookie,variables:next})).workspace
    assert.deepEqual([updated.kind,updated.revision],['saved',2])
    const late = (await send(server,'Save',{cookie,variables:first})).workspace
    assert.deepEqual([late.kind,late.receiptRevision,late.revision],['replayed',1,2])
    assert.equal((await send(server,'Save',{cookie,variables:{...first,scenario:scenario(20)}})).workspace.kind,'conflict')
    assert.equal((await send(server,'Save',{cookie,variables:{...next,commandId:'proof-stale-edit-0003'}})).workspace.kind,'stale')

    const interrupted = {commandId:'proof-interrupted-004',expectedRevision:2,scenario:scenario(22)}
    await admin.query(`CREATE TRIGGER adjustable_proof_interrupt BEFORE INSERT ON adjustable_workspace_receipts
      FOR EACH ROW BEGIN IF NEW.command_id = 'proof-interrupted-004' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Disposable receipt failure'; END IF; END`)
    assert.equal((await send(server,'Save',{cookie,variables:interrupted})).workspace.kind,'unavailable')
    await stop(server)
    await installWorkspaceSchema(setup)
    server = await start()
    const reopened = (await send(server,'Load',{cookie})).workspace
    assert.equal(reopened.revision,2)
    assert.equal(JSON.parse(reopened.scenario).assumptions.work.pace,18)

    const separate = 'https://alternate.test'
    alternate = await start({APP_ORIGIN:separate})
    const other = await send(alternate,'Load',{cookie,headers:{Host:new URL(separate).host,Origin:separate}})
    assert.equal(other.workspace.kind,'expired')

    now += 60 * 60 * 1000
    assert.equal((await send(server,'Start',{cookie})).workspace.expiresAt,expiry)
    now = initialTime + WORKSPACE_TTL - 1
    assert.equal((await send(server,'Load',{cookie})).workspace.kind,'loaded')
    now++
    assert.equal((await send(server,'Load',{cookie})).workspace.kind,'expired')
    const verifier = createHash('sha256').update(origin+'\0'+cookie.split('=')[1]).digest()
    const [stillPresent] = await proof.execute('SELECT verifier FROM adjustable_workspaces WHERE verifier = ?',[verifier])
    assert.deepEqual(stillPresent[0]?.verifier,verifier)
    assert.equal(await workspaceStore(proof,{clock:() => now}).cleanup(),1)
    const [removed] = await proof.execute('SELECT verifier FROM adjustable_workspaces WHERE verifier = ?',[verifier])
    assert.equal(removed[0],undefined)

    const second = cookieOf(await send(server,'Start'))
    await send(server,'Save',{cookie:second,variables:first})
    const reset = await send(server,'Reset',{cookie:second})
    assert.equal(reset.workspace.kind,'reset')
    assert.match(reset.headers['set-cookie'][0],/Max-Age=0/)
    assert.equal((await send(server,'Load',{cookie:second})).workspace.kind,'expired')
    const secondKey = createHash('sha256').update(origin+'\0'+second.split('=')[1]).digest()
    const [receipt] = await proof.execute('SELECT command_id FROM adjustable_workspace_receipts WHERE verifier = ?',[secondKey])
    assert.equal(receipt[0],undefined)
  } finally {
    await Promise.all([stop(server),stop(alternate)])
    await proof.end()
    await admin.end()
  }
})
