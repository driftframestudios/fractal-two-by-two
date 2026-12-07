import React,{useEffect,useLayoutEffect,useRef,useSyncExternalStore} from 'react'
import {createRoot} from 'react-dom/client'
import {Receipt} from './Receipt.jsx'
import {Funding} from './Funding.jsx'
import {Brief} from './Brief.jsx'
import {Proposals} from './Proposals.jsx'
import {Report} from './Report.jsx'
import {setupFor} from './contract.mjs'
import {changeReading,money,number,paidHours,workUnits} from './model.mjs'
import './workbench.css'

const panels={
  receipt:{short:'Receipt',title:'Operating receipt',detail:'What does this choice cost each month?',Component:Receipt},
  brief:{short:'Decision brief',title:'Decision brief',detail:'Read one decision from two perspectives.',Component:Brief},
  funding:{short:'Funding',title:'Initiative funding',detail:'Compare the work with the capacity already funded.',Component:Funding},
  proposals:{short:'Proposals',title:'Scenario proposals',detail:'Try a different assumption or a complete worked example.',Component:Proposals},
  report:{short:'Handoff',title:'Scenario summary',detail:'Capture the accepted decision for a colleague.',Component:Report}
}
const fields={
  'work.rate':'Loaded hourly rate','human.basis':'Time basis','human.unit':'Pace unit','human.entry':'Entered pace',
  'operating.inputPrice':'Input price per million tokens','operating.outputPrice':'Output price per million tokens','change.accepted':'Assigned change work',
  'risk.choice':'Decision','change.hours':'One-time hours','change.rate':'Work cost per hour','change.funding':'Funding treatment','lens':'Interpretive lens'
}
function val(value) {return value===null?'Open':value===true?'Included':value===false?'Excluded':typeof value==='number'?number(value):String(value)}
function describe(path,investment) {
  const u=workUnits(investment)
  if(path==='work.pace')return u.work+' per paid hour'
  if(path==='work.monthly')return u.work+' per month'
  if(path==='operating.reviewShare')return u.work+' (%)'
  return fields[path]??path.split('.').at(-1).replace(/([A-Z])/g,' $1').replace(/^./,l=>l.toUpperCase())}
function PreviewBar({s,store}) {
  const p=s.preview
  if(!p)return <div className="iw-foot"><span>Accepted · revision {s.revision}</span><button type="button" disabled={!s.canUndo} onClick={()=>store.undo()}>Undo last edit</button></div>
  const errors=Object.values(p.errors),b=p.base
  let left=paidHours(b.receipt.human.totalHours),right=paidHours(p.receipt.human.totalHours),label=changeReading(b.receipt.human.totalHours,p.receipt.human.totalHours)
  const branch=p.changes.find(c=>/^funding\.(baseline|pilot|rollout)\./.test(c.path))?.path.split('.')[1]??'pilot'
  if(p.changes.some(c=>/^funding\.|^change\./.test(c.path))){
    const before=b.funding[branch],after=p.funding[branch]
    left=money(before.known)+(before.complete?'':' known');right=money(after.known)+(after.complete?'':' known')
    label=branch[0].toUpperCase()+branch.slice(1)+' funding on this horizon'
  }else if(b.receipt.human.totalHours===p.receipt.human.totalHours){
    left=money(b.receipt.known)+(b.receipt.complete?'':' known')
    right=money(p.receipt.known)+(p.receipt.complete?'':' known')
    label='Monthly operating estimate'
  }
  return <div className="iw-foot iw-preview">
    <span className="iw-badge">Preview · revision {p.baseRevision}</span>
    <strong>{p.stale?'A later edit changed this comparison':label}</strong>
    <div className="iw-before"><span>Accepted <b>{left}</b></span><span>Proposed <b>{right}</b></span></div>
    {p.target && <span className="iw-note">Cube choice on Apply · {p.target.label}</span>}
    {errors.length>0 && <span className="iw-error">{errors[0]}</span>}
    <div className="iw-actions">{p.stale?<button className="iw-primary" type="button" onClick={()=>store.rebase()}>Compare with latest revision</button>:
      <button type="button" className="iw-primary" disabled={Boolean(errors.length)} onClick={()=>store.apply()}>Apply preview</button>}
      <button type="button" onClick={()=>store.cancel()}>Cancel preview</button></div>
  </div>
}
export function InvestmentWorkbench({store,showLauncher=true}) {
  const s=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot)
  const dialog=useRef(null),content=useRef(null),isOpen=Boolean(s.panel)
  const setup=setupFor(s.investment)
  const panel=panels[s.panel]??panels.receipt, Component=panel.Component
  useLayoutEffect(()=>{
    const el=dialog.current;if(!el)return
    if(isOpen && !el.open){if(el.showModal)el.showModal();else el.setAttribute('open','')}
    else if(!isOpen && el.open){if(el.close)el.close();else el.removeAttribute('open')}
  },[isOpen])
  useEffect(()=>{if(content.current)content.current.scrollTop=0},[s.panel])
  return <div className="iw-shell" data-investment-workbench="">
    {showLauncher && <section className="iw-launch" aria-label="Investment and handoff"><div><span className="iw-eyebrow">{setup?setup.name+' · '+setup.choice.name:'Investment and handoff'}</span>
      {s.context.exampleFigures&&<p className="iw-note">This link opens with the guide’s example budget.</p>}
      <p>{money(s.receipt.known)}{s.receipt.complete?'':' known'} a month <span>·</span> {paidHours(s.receipt.human.totalHours)}</p></div>
      <nav aria-label="Investment readings"><button type="button" onClick={e=>store.open('receipt',e.currentTarget)}>Operating receipt</button>
        <button type="button" onClick={e=>store.open('brief',e.currentTarget)}>Decision brief</button>
        <button type="button" onClick={e=>store.open('funding',e.currentTarget)}>Compare initiatives</button>
        <button type="button" onClick={e=>store.open('proposals',e.currentTarget)}>Try a proposal</button>
        <button type="button" onClick={e=>store.open('report',e.currentTarget)}>Scenario summary</button>
        {setup && <button type="button" disabled={Boolean(s.preview)} onClick={()=>store.openSetup()}>Change circumstances</button>}</nav></section>}
    <dialog className="iw-sheet" ref={dialog} aria-labelledby="iw-heading" aria-describedby="iw-subheading"
      onKeyDown={e=>{if(e.key==='Escape' && !e.defaultPrevented){e.preventDefault();e.stopPropagation();store.close()}}}
      onCancel={e=>{e.preventDefault();store.close()}} onClick={e=>{if(e.target===dialog.current){
        const box=dialog.current.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)store.close()
      }}}>
      <div className="iw-head"><div><span className="iw-eyebrow">{setup?setup.name+' · '+setup.choice.name:'Investment · '+(s.context.outcome||'Selected decision')}</span>
        <h3 id="iw-heading">{panel.title}</h3><p id="iw-subheading">{panel.detail}</p></div><button type="button" className="iw-close" aria-label="Close investment drawer" onClick={()=>store.close()}>Close</button></div>
      <nav className="iw-tabs" aria-label="Investment sections">{Object.entries(panels).map(([id,p])=><button key={id} type="button" aria-current={id===s.panel?'page':undefined} onClick={()=>store.open(id)}>{p.short}</button>)}</nav>
      <div className="iw-content" ref={content}>
        {s.context.exampleFigures&&<p className="iw-note">This link opens with the guide’s example budget.</p>}
        {s.preview && s.panel!=='report' && <div className="iw-draft-note"><span className="iw-badge">Draft preview</span> {s.preview.label}
          {s.preview.changes.length>0 && <details><summary>Review changed assumptions</summary><ul>{s.preview.changes.map(c=><li key={c.path}>{describe(c.path,s.preview.investment)} · {val(c.from)} → {val(c.to)}</li>)}</ul></details>}
          {s.preview.full && <p>The full example replaces the current route, rules, audience and investment assumptions. Undo can restore this revision.</p>}</div>}
        {s.panel && <Component s={s} store={store}/>}
      </div>
      {s.panel && <PreviewBar s={s} store={store}/>}
      <p className="iw-notice" aria-live="polite" aria-atomic="true">{s.notice}</p>
    </dialog>
  </div>
}
export function mountInvestment(element,store,props={}) {
  const root=createRoot(element);root.render(<InvestmentWorkbench store={store} {...props}/>)
  return ()=>root.unmount()
}
