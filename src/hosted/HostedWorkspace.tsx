import {createElement, useEffect, useLayoutEffect, useRef, useState} from 'react'
import type {DecisionStore} from '../decision/store.ts'

interface WorkspaceResult {
  kind: string
  revision: number | null
  receiptRevision: number | null
  expiresAt: string | null
  scenario: string | null
}

interface Save {
  commandId: string
  expectedRevision: number
  scenario: string
}

type Operation = 'Start' | 'Status' | 'Load' | 'Save' | 'Reset'
const pendingSaves = new WeakMap<DecisionStore, Save>()

async function workspace(operationName: Operation, variables?: Save): Promise<WorkspaceResult> {
  const response = await fetch('/api/workspace',{
    method:'POST',
    credentials:'same-origin',
    headers:{'Content-Type':'application/json','X-Adjustable-Workspace':'1'},
    body:JSON.stringify({operationName,variables}),
    signal:AbortSignal.timeout(12000)
  })
  if (response.status === 422) return {kind:'invalid',revision:null,receiptRevision:null,expiresAt:null,scenario:null}
  if (!response.ok) throw new Error('Workspace unavailable')
  const result = (await response.json()).data?.workspace as WorkspaceResult | undefined
  if (typeof result?.kind !== 'string') throw new Error('Workspace response interrupted')
  return result
}

function exportDecision(store: DecisionStore) {
  const url = URL.createObjectURL(new Blob([store.exportScenario({includeMemory:true})],{type:'application/json'}))
  const download = document.createElement('a')
  download.href = url
  download.download = 'adjustable-2x2-decision.json'
  download.click()
  setTimeout(() => URL.revokeObjectURL(url),1000)
}

const messages: Record<string,string> = {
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
}

export function HostedWorkspace({store}: {store: DecisionStore}) {
  const [known,setKnown] = useState<WorkspaceResult>()
  const [notice,setNotice] = useState('Checking browser workspace…')
  const [problem,setProblem] = useState(false)
  const [busy,setBusy] = useState(true)
  const [needsLoad,setNeedsLoad] = useState(false)
  const active = useRef(true)
  const mountedStore = useRef<DecisionStore>()

  useLayoutEffect(() => {
    mountedStore.current = store
    return () => { mountedStore.current = undefined }
  },[store])

  useEffect(() => {
    let current = true
    const pending = pendingSaves.get(store)
    void workspace('Status').then(result => {
      if (!current || mountedStore.current !== store) return
      if (pendingSaves.get(store) === pending && ['expired','none'].includes(result.kind)) pendingSaves.delete(store)
      setKnown(result)
      setNotice(messages[result.kind] ?? messages.unavailable)
      setProblem(result.kind === 'unavailable')
    }, () => {
      if (!current || mountedStore.current !== store) return
      setNotice(messages.unavailable)
      setProblem(true)
    }).finally(() => {
      if (!current || mountedStore.current !== store) return
      active.current = false
      setBusy(false)
    })
    return () => { current = false }
  },[store])

  async function send(operation: Operation, save?: Save) {
    if (active.current) return
    active.current = true
    setBusy(true)
    setProblem(false)
    setNotice({Start:'Starting browser workspace…',Load:'Opening saved decision…',Save:'Saving your decision…',
      Reset:'Resetting browser workspace…',Status:'Checking browser workspace…'}[operation])
    const decision = store.getSnapshot()
    if (save) pendingSaves.set(store,save)
    const pending = pendingSaves.get(store)
    try {
      const result = await workspace(operation,save)
      // A dismissed panel cannot settle the retry owned by a later panel.
      if (mountedStore.current !== store) return
      const current = pendingSaves.get(store)
      if (save && current?.commandId === save.commandId && result.kind !== 'unavailable') pendingSaves.delete(store)
      if (!save && current === pending && ['expired','reset','none'].includes(result.kind)) pendingSaves.delete(store)
      if (result.kind !== 'unavailable' && result.kind !== 'invalid') setKnown(result)
      if (['stale','conflict'].includes(result.kind)) setNeedsLoad(true)
      if ((operation === 'Start' && result.kind === 'ready') || ['reset','expired'].includes(result.kind)) setNeedsLoad(false)
      setProblem(['expired','stale','conflict','invalid','quota','unavailable'].includes(result.kind))
      if (result.kind === 'loaded' && result.scenario !== null) {
        if (store.getSnapshot() !== decision) {
          setNotice('Your current decision changed while loading. Open the saved decision when you are ready.')
          return
        }
        const opened = store.openScenario(result.scenario)
        setNeedsLoad(!opened.ok)
        setProblem(!opened.ok)
        setNotice(opened.ok ? 'Opened the saved decision.' : opened.error.message)
      } else if (result.kind === 'replayed') {
        const newer = (result.revision ?? 0) > (result.receiptRevision ?? 0)
        setNeedsLoad(newer)
        setNotice(newer ? 'The earlier save succeeded. A newer decision remains in storage.' : 'The earlier save succeeded.')
      } else {
        setNotice(result.kind === 'unavailable' && save
          ? 'The save result is uncertain. Retry the same save or export the current decision.'
          : messages[result.kind] ?? messages.unavailable)
      }
    } catch {
      if (mountedStore.current !== store) return
      setProblem(true)
      setNotice(save ? 'The save result is uncertain. Retry the same save or export the current decision.' : messages.unavailable)
    } finally {
      active.current = false
      if (mountedStore.current === store) setBusy(false)
    }
  }

  const pending = pendingSaves.get(store)
  const revision = known?.revision
  const expiry = known?.expiresAt
  const open = revision != null && expiry != null
  return <section aria-labelledby="hosted-workspace-heading">
    <h3 id="hosted-workspace-heading">Browser workspace</h3>
    <p>Save this browser’s decision and assumptions for 24 hours from the time you start. Anyone using this browser profile can open it during that time.</p>
    <p role={problem ? 'alert' : 'status'}>{busy && createElement('turning-cube')}{notice}</p>
    {open && <p>Available until <time dateTime={expiry}>{new Date(expiry).toLocaleString()}</time>.</p>}
    {pending
      ? <button type="button" disabled={busy} onClick={() => void send('Save',pending)}>Retry the same save</button>
      : open && <button type="button" disabled={busy || needsLoad} onClick={() => void send('Save',{
        commandId:crypto.randomUUID(), expectedRevision:revision, scenario:store.exportScenario({includeMemory:true})
      })}>Save current decision</button>}
    {open ? <>
      <button type="button" disabled={busy} onClick={() => void send('Load')}>Open saved decision</button>
      <button type="button" disabled={busy} onClick={() => void send('Reset')}>Reset saved workspace</button>
    </> : <button type="button" disabled={busy || Boolean(pending)} onClick={() => void send('Start')}>Start browser workspace</button>}
    <button type="button" onClick={() => exportDecision(store)}>Export current decision</button>
  </section>
}

export default HostedWorkspace
