import {createElement, lazy,Suspense,useLayoutEffect,useRef,useState} from 'react'
import {session} from './session'
const HostedWorkspace=lazy(()=>import('../hosted/HostedWorkspace'))
export default function DecisionPanel() {
  const slot=useRef<HTMLDivElement>(null)
  const [storage,setStorage]=useState(false)
  useLayoutEffect(()=>{
    const {parking,editor}=session()
    slot.current!.append(editor)
    return ()=>{parking.append(editor)}
  },[])
  return <><div ref={slot}/><details className="storage-choice" onToggle={e=>setStorage(e.currentTarget.open)}>
    <summary>Save for this browser</summary>
    {storage && <Suspense fallback={<p role="status">{createElement('turning-cube')}Opening the browser workspace…</p>}><HostedWorkspace store={session().store}/></Suspense>}
  </details></>
}
