import {createElement, useEffect, useLayoutEffect, useRef, useState} from 'react'
import type {DecisionStore} from '../decision/store.ts'

import {initialPanel,progress,settle,workspace,type Operation,type Save} from './workspace.ts'

const awaitingLoad = new WeakSet<DecisionStore>()
const pendingSaves = new WeakMap<DecisionStore, Save>()

function exportDecision(store: DecisionStore) {
  const url = URL.createObjectURL(new Blob([store.exportScenario({includeMemory:true})],{type:'application/json'}))
  const download = document.createElement('a')
  download.href = url
  download.download = 'adjustable-2x2-decision.json'
  download.click()
  setTimeout(() => URL.revokeObjectURL(url),1000)
}

export function HostedWorkspace({store}: {store: DecisionStore}) {
  const [panel,setPanel] = useState(initialPanel)
  const [busy,setBusy] = useState(true)
  const active = useRef(true)
  const mountedStore = useRef<DecisionStore>()
  const {problem,notice,needsLoad} = panel

  useLayoutEffect(() => {
    mountedStore.current = store
    return () => { mountedStore.current = undefined }
  },[store])

  useEffect(() => {
    let current = true
    active.current = true
    setBusy(true)
    setPanel(initialPanel)
    const pending = pendingSaves.get(store)
    void workspace('Status').then(result => {
      if (!current || mountedStore.current !== store) return
      const next = settle({...initialPanel,needsLoad:awaitingLoad.has(store)},result,pending)
      if (!next.needsLoad) awaitingLoad.delete(store)
      if (!next.pending && pendingSaves.get(store) === pending) pendingSaves.delete(store)
      setPanel(next)
      active.current = false
      setBusy(false)
    })
    return () => { current = false }
  },[store])

  async function send(operation:Operation, save?:Save) {
    if (active.current) return
    active.current = true
    setBusy(true)
    setPanel({...panel,problem:false,notice:progress[operation]})
    const decision = store.getSnapshot()
    if (save) pendingSaves.set(store,save)
    const observed = pendingSaves.get(store)
    try {
      const result = await workspace(operation,save)
      // A dismissed panel cannot settle the retry owned by a later panel.
      if (mountedStore.current !== store) return
      let load:'changed'|{error:string}|undefined
      if (result.kind === 'loaded') {
        if (store.getSnapshot() !== decision) load = 'changed'
        else {
          const opened = store.openScenario(result.scenario)
          if (!opened.ok) load = {error:opened.error.message}
        }
      }
      const next = settle(panel,result,observed,load)
      if (next.needsLoad) awaitingLoad.add(store)
      else awaitingLoad.delete(store)
      if (!next.pending && pendingSaves.get(store) === observed) pendingSaves.delete(store)
      setPanel(next)
    } finally {
      if (mountedStore.current === store) {
        active.current = false
        setBusy(false)
      }
    }
  }

  const pending = pendingSaves.get(store)
  const revision = panel.current?.revision
  const expiry = panel.current?.expiresAt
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
