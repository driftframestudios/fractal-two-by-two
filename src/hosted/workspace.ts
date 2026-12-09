import {diagnose,requestDeadline} from '../production/recovery.ts'
import {isRecord} from '../decision/types.ts'

export interface Save {
  commandId: string
  expectedRevision: number
  scenario: string
}

export const progress = {
  Start:'Starting browser workspace…', Load:'Opening saved decision…', Save:'Saving your decision…',
  Reset:'Resetting browser workspace…', Status:'Checking browser workspace…'
}
export type Operation = keyof typeof progress
interface Revision {revision:number; expiresAt:string}
type Reply =
  | {kind:'unavailable'|'invalid'|'none'|'expired'|'reset'|'full'}
  | (Revision & {kind:'ready'|'empty'|'quota'|'stale'|'conflict'})
  | (Revision & {kind:'saved'|'replayed'; receiptRevision:number})
  | (Revision & {kind:'loaded'; scenario:string})

const unavailable = {kind:'unavailable'} as const

function decode(operation:Operation, body:unknown, save?:Save):Reply {
  if (!isRecord(body) || body.errors != null || !isRecord(body.data)) return unavailable
  const row = body.data.workspace
  if (!isRecord(row)) return unavailable
  const {kind,revision,receiptRevision,expiresAt,scenario} = row
  if (operation === 'Start' && kind === 'quota') return {kind:'full'}
  if (operation !== 'Start' && (kind === 'none' || kind === 'expired')) return {kind}
  if (operation === 'Reset' && kind === 'reset') return {kind}
  if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0 ||
      typeof expiresAt !== 'string' || !Number.isFinite(Date.parse(expiresAt))) return unavailable
  const current = {revision,expiresAt}
  if (operation === 'Start' || operation === 'Status') {
    return kind === 'ready' ? {kind,...current} : unavailable
  }
  if (operation === 'Load') {
    if (kind === 'empty' && revision === 0 && scenario === null) return {kind,...current}
    if (kind === 'loaded' && revision > 0 && typeof scenario === 'string') return {kind,...current,scenario}
  }
  if (operation === 'Save' && save) {
    if (kind === 'quota' || kind === 'stale' || kind === 'conflict') return {kind,...current}
    // A replay identifies our write even when someone has since saved a newer revision.
    if (receiptRevision === save.expectedRevision + 1 && typeof receiptRevision === 'number' &&
        ((kind === 'saved' && revision === receiptRevision) || (kind === 'replayed' && revision >= receiptRevision))) {
      return {kind,...current,receiptRevision}
    }
  }
  return unavailable
}

export async function workspace(operationName:Operation, variables?:Save):Promise<Reply> {
  try {
    const response = await fetch('/api/workspace',{
      method:'POST', credentials:'same-origin',
      headers:{'Content-Type':'application/json','X-Adjustable-Workspace':'1'},
      body:JSON.stringify({operationName,variables}), signal:AbortSignal.timeout(requestDeadline)
    })
    if (operationName === 'Save' && response.status === 422) {
      const body:unknown = await response.json()
      if (isRecord(body) && Array.isArray(body.errors) && body.errors[0]?.message === 'INVALID_SCENARIO') return {kind:'invalid'}
    }
    if (!response.ok) {
      diagnose(operationName,'http',response.status)
      return unavailable
    }
    const result=decode(operationName,await response.json(),variables)
    if (result.kind==='unavailable') diagnose(operationName,'response')
    return result
  } catch (error) {
    const timeout=error instanceof DOMException && error.name==='TimeoutError'
    diagnose(operationName,timeout?'timeout':error instanceof SyntaxError?'json':'network')
    return unavailable
  }
}

const messages = {
  uncertain:'The save result is uncertain. Retry the same save or export the current decision.',
  changed:'Your current decision changed while loading. Open the saved decision when you are ready.',
  loaded:'Opened the saved decision.',
  replayed:'The earlier save succeeded.',
  newer:'The earlier save succeeded. A newer decision remains in storage.',
  full:'Storage is full. Export your current decision to keep a copy.',
  none:'Start a browser workspace to save this decision for up to 24 hours.',
  ready:'This browser workspace is ready.',
  empty:'This workspace is ready for its first saved decision.',
  saved:'Your decision was saved.',
  expired:'The saved workspace has expired. You can start again or export your current decision.',
  reset:'The saved workspace has been removed.',
  stale:'A newer decision is saved. Open it before saving another edit.',
  conflict:'This save no longer matches its previous request. Open the saved decision or export your current choice.',
  invalid:'The workspace couldn’t accept this scenario. Export it to keep a copy.',
  quota:'The workspace has reached its save limit. Export the current decision to keep a copy.',
  unavailable:'Storage is unavailable. Your current decision is available to export.'
} as const

export interface Panel {
  current?:Revision
  needsLoad:boolean
  notice:string
  problem:boolean
}

export const initialPanel:Panel = {needsLoad:false,notice:progress.Status,problem:false}

export function settle(panel:Panel, reply:Reply, pending?:Save, load?:'changed'|{error:string}):Panel & {pending?:Save} {
  const {kind} = reply
  const current = 'revision' in reply ? {revision:reply.revision,expiresAt:reply.expiresAt} : undefined
  const notice = messages[kind]
  switch (kind) {
    case 'unavailable':
      return {...panel,pending,notice:pending ? messages.uncertain : notice,problem:true}
    case 'ready':
      if (panel.needsLoad) return {current,pending,needsLoad:true,notice:messages.stale,problem:true}
      return {current,pending,needsLoad:false,notice:pending ? messages.uncertain : notice,problem:!!pending}
    case 'expired': case 'none': case 'reset': case 'full':
      return {needsLoad:false,notice,problem:kind==='expired' || kind==='full'}
    case 'invalid':
      return {current:panel.current,needsLoad:panel.needsLoad,notice,problem:true}
    case 'stale': case 'conflict':
      return {current,needsLoad:true,notice,problem:true}
    case 'loaded':
      return {current,pending,needsLoad:!!load,problem:!!load,
        notice:load==='changed' ? messages.changed : load?.error ?? notice}
    case 'replayed': {
      const newer = reply.revision > reply.receiptRevision
      return {current,needsLoad:newer,notice:newer ? messages.newer : notice,problem:false}
    }
    case 'empty': case 'quota': case 'saved':
      return {current,pending:kind==='empty' ? pending : undefined,needsLoad:false,notice,problem:kind==='quota'}
  }
}
