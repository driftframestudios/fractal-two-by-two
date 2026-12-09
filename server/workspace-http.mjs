import {createSchema, createYoga} from 'graphql-yoga'
import {MAX_FILE, parseBoundedJson} from '../src/decision/bounds.ts'
import {readScenario, writeScenario} from '../src/decision/exchange.ts'

export const workspacePath = '/api/workspace'
export const requestLimit = 2 * MAX_FILE + 1024
const neededFields = 'kind revision receiptRevision expiresAt scenario'
const operations = Object.freeze({
  Start: `mutation Start { workspace: start { ${neededFields} } }`,
  Status: `query Status { workspace: status { ${neededFields} } }`,
  Load: `query Load { workspace: load { ${neededFields} } }`,
  Save: `mutation Save($commandId: String!, $expectedRevision: Int!, $scenario: String!) {
    workspace: save(commandId: $commandId, expectedRevision: $expectedRevision, scenario: $scenario) { ${neededFields} }
  }`,
  Reset: `mutation Reset { workspace: reset { ${neededFields} } }`
})

class AdmissionError extends Error {
  constructor(status,code) {
    super(code)
    this.status = status
  }
}

function reject(response,status,code) {
  response.writeHead(status,{
    'Content-Type':'application/json; charset=utf-8',
    ...(status === 405 ? {Allow:'POST'} : {}),
    ...(status === 413 ? {Connection:'close'} : {})
  }).end(JSON.stringify({errors:[{message:code}]}))
}

export function trustedOrigin(value) {
  if (!value) return undefined
  const url = new URL(value)
  const loopback = ['localhost','127.0.0.1','[::1]'].includes(url.hostname)
  if (url.href !== url.origin + '/' || !(url.protocol === 'https:' || (loopback && url.protocol === 'http:'))) {
    throw new Error('APP_ORIGIN must be the HTTPS deployment root or a loopback HTTP origin.')
  }
  return url
}

const secureCookie = '__Host-adjustable-workspace'
const loopbackCookie = 'adjustable-workspace-dev'

// The hosting proxy terminates HTTPS. Compare the browser origin with the Host delivered to Node.
function requestOrigin(headers, pinned) {
  const raw = headers.origin
  if (!raw || !headers.host || raw.length > 255 ||
      (headers['sec-fetch-site'] && headers['sec-fetch-site'] !== 'same-origin')) return
  try {
    const url = trustedOrigin(raw)
    if (raw !== url.origin || (pinned && pinned.origin !== raw)) return
    const host = headers.host.toLowerCase()
    const defaultPort = url.protocol === 'https:' ? '443' : '80'
    if (host === url.host || (!url.port && host === url.hostname + ':' + defaultPort)) return url
  } catch {
    return
  }
}

function tokenFrom(value, name) {
  if (typeof value !== 'string') return undefined
  const matching = value.split(';').map(part => part.trim()).filter(part => part.startsWith(name + '='))
  if (matching.length !== 1) return undefined
  const token = matching[0].slice(name.length + 1)
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : undefined
}

async function parameters(request, options) {
  const length = Number(request.headers['content-length'] || 0)
  if (length > requestLimit) throw new AdmissionError(413,'REQUEST_TOO_LARGE')
  const chunks = []
  let total = 0
  for await (const chunk of request.iterator({destroyOnReturn:false})) {
    total += chunk.length
    if (total > requestLimit) throw new AdmissionError(413,'REQUEST_TOO_LARGE')
    chunks.push(chunk)
  }
  let text
  try {text = new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,total))}
  catch {throw new AdmissionError(400,'INVALID_REQUEST')}
  const parsed = parseBoundedJson(text,requestLimit,3)
  if (!parsed.ok) throw new AdmissionError(400,'INVALID_REQUEST')
  const input = parsed.value
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => key !== 'operationName' && key !== 'variables') ||
      typeof input.operationName !== 'string' || !Object.hasOwn(operations,input.operationName)) {
    throw new AdmissionError(400,'UNKNOWN_OPERATION')
  }
  const {operationName, variables = {}} = input
  if (!variables || typeof variables !== 'object' || Array.isArray(variables)) throw new AdmissionError(400,'INVALID_VARIABLES')
  if (operationName !== 'Save') {
    if (Object.keys(variables).length) throw new AdmissionError(400,'INVALID_VARIABLES')
    return {operationName,variables}
  }
  if (Object.keys(variables).some(key => !['commandId','expectedRevision','scenario'].includes(key)) ||
      typeof variables.commandId !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(variables.commandId) ||
      !Number.isInteger(variables.expectedRevision) || variables.expectedRevision < 0 || variables.expectedRevision > 2147483647 ||
      typeof variables.scenario !== 'string' || Buffer.byteLength(variables.scenario) > MAX_FILE) {
    throw new AdmissionError(400,'INVALID_VARIABLES')
  }
  const admission = readScenario(variables.scenario,options)
  if (!admission.ok) throw new AdmissionError(422,'INVALID_SCENARIO')
  const scenario = writeScenario(admission.value,options,{includeMemory:true})
  if (Buffer.byteLength(scenario) > MAX_FILE) throw new AdmissionError(422,'INVALID_SCENARIO')
  return {operationName, variables:{...variables,scenario}}
}

const storageCodes = new Set(['ER_LOCK_DEADLOCK','ER_LOCK_WAIT_TIMEOUT','ER_CHECK_CONSTRAINT_VIOLATED',
  'ER_ACCESS_DENIED_ERROR','ER_NO_SUCH_TABLE','ECONNREFUSED','ETIMEDOUT','PROTOCOL_CONNECTION_LOST'])

export function workspaceHttp({origin:pinned, store, scenarioOptions = {}, onDatabaseError = () => {}}) {
  const resolve = operation => async (_parent, args, {workspaceOrigin,token,setCookie}) => {
    let result
    try {result = await store.execute(operation,{origin:workspaceOrigin,token},args)}
    catch (error) {
      try {onDatabaseError(storageCodes.has(error?.code) ? error.code : 'WORKSPACE_ERROR')}
      catch { /* Storage recovery also works with logging disabled. */ }
      return {kind:'unavailable'}
    }
    if (result.token) setCookie(result.token,'Expires=' + new Date(result.expiresAt).toUTCString())
    if (['expired','reset'].includes(result.kind)) setCookie('','Max-Age=0')
    return result
  }
  const yoga = createYoga({
    graphqlEndpoint:workspacePath,
    graphiql:false, cors:false, logging:false, multipart:false,
    schema:createSchema({
      typeDefs:`
        type Workspace {
          kind: String!
          revision: Int
          receiptRevision: Int
          expiresAt: String
          scenario: String
        }
        type Query { status: Workspace!, load: Workspace! }
        type Mutation {
          start: Workspace!
          save(commandId: String!, expectedRevision: Int!, scenario: String!): Workspace!
          reset: Workspace!
        }
      `,
      resolvers:{
        Query:{status:resolve('Status'),load:resolve('Load')},
        Mutation:{start:resolve('Start'),save:resolve('Save'),reset:resolve('Reset')}
      }
    })
  })

  return async (request,response) => {
    response.setHeader('Cache-Control','no-store')
    response.setHeader('X-Content-Type-Options','nosniff')
    if (request.method !== 'POST') return reject(response,405,'POST_REQUIRED')
    const origin = requestOrigin(request.headers,pinned)
    if (!origin || request.headers['x-adjustable-workspace'] !== '1') return reject(response,403,'ORIGIN_REQUIRED')
    const encoding = request.headers['content-encoding']
    if (String(request.headers['content-type']).split(';')[0].trim().toLowerCase() !== 'application/json' ||
        (encoding && encoding !== 'identity')) return reject(response,415,'JSON_REQUIRED')
    if (!store) return reject(response,503,'WORKSPACE_UNAVAILABLE')
    let admitted
    try {admitted = await parameters(request,scenarioOptions)}
    catch (error) {
      if (error instanceof AdmissionError) return reject(response,error.status,error.message)
      throw error
    }
    const secure = origin.protocol === 'https:'
    const cookieName = secure ? secureCookie : loopbackCookie
    const flags = '; Path=/; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : '')
    const reply = await yoga.fetch(new URL(workspacePath,origin),{
      method:'POST',
      headers:{'content-type':'application/json',accept:'application/json'},
      body:JSON.stringify({...admitted,query:operations[admitted.operationName]})
    },{
      workspaceOrigin:origin.origin,
      token:tokenFrom(request.headers.cookie,cookieName),
      setCookie:(token,expiry) => response.setHeader('Set-Cookie',cookieName + '=' + token + flags + '; ' + expiry)
    })
    response.writeHead(reply.status,{'Content-Type':reply.headers.get('content-type') || 'application/json'})
      .end(Buffer.from(await reply.arrayBuffer()))
  }
}
