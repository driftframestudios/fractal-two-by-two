import {acceptRack,initialInvestment,initialWork,decodeInvestment} from './contract.mjs'
import {operatingReceipt,bridge} from './model.mjs'
import {fundingComparison,lenses} from './funding.mjs'
import {candidate,cubeEffect,example,materialErrors,presets,readPath} from './proposals.mjs'

const clone=v=>structuredClone(v)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const panels=['receipt','brief','funding','proposals','report']
const freeze=v=>{if(v && typeof v==='object' && !Object.isFrozen(v)){Object.freeze(v);Object.values(v).forEach(freeze)}return v}
function localDecisionStore() {
  let now={revision:1,work:initialWork(),investment:initialInvestment()}
  const listeners=new Set(),history=[]
  return {getSnapshot:()=>now,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)},
    commit(commands) {
      const {work,investment}=commands.at(-1)
      history.push(now);now={revision:now.revision+1,work,investment};listeners.forEach(fn=>fn())
    },undo(){if(!history.length)return;now={...history.pop(),revision:now.revision+1};listeners.forEach(fn=>fn())}}
}
export function createInvestmentStore(options={}) {
  const decision=options.decisionStore??localDecisionStore()
  const listeners=new Set(), contextDefault={path:[],axes:[],outcome:'',conditions:'',ruleStatus:'',matrixRows:[],persona:'Business leadership'}
  let ctx=contextDefault, pending=null, panel=null, origin=null, notice='', frozenReport=null,viewLens=null
  let snapshot,disposed=false,knownAccepted=null,undoTarget
  function accepted() {
    const s=decision.getSnapshot()
    if(knownAccepted?.scenario===s)return knownAccepted.value
    if(knownAccepted?.value.investment.example!==s.investment?.example)viewLens=null
    const value=freeze({revision:s.revision,work:{...s.work},investment:decodeInvestment(s.investment??initialInvestment())})
    knownAccepted={scenario:s,value}
    return value
  }
  const project=a=>({...a,rack:{...a.work},receipt:operatingReceipt(a.work,a.investment),
    risk:bridge(a.investment.risk),funding:fundingComparison(a.work,a.investment)})
  function preview() {
    if(!pending)return null
    const {base,ops,raw,errors,id,label}=pending
    const next=candidate(base,id,[...ops])
    const validErrors={...materialErrors(next.work,next.investment),...errors}
    const changes=[...ops].filter(([key,value])=>!same(key.startsWith('work.')?readPath(base,key):readPath(base.investment,key),value)).map(([path,to])=>({
      path,from:path.startsWith('work.')?readPath(base,path):readPath(base.investment,path),to}))
    const route=cubeEffect(id)
    const layout=presets[id]?.kind==='Full example'?{}:pending.baseIdentity.layouts?.[route?.area==='use'?'task':route?.area]??{}
    return {id,label,target:route?{...route,layout}:null,baseRevision:base.revision,stale:pending.baseIdentity!==decision.getSnapshot(),
      ...project(next),changes,raw:{...raw},errors:validErrors,base:project(base),full:presets[id]?.kind==='Full example'}
  }
  function publish() {
    if(disposed)return
    const a=accepted()
    const current=decision.getSnapshot()
    const context={...ctx,setup:current.setup,exampleFigures:current.exampleFigures,
      setupSelections:current.setup?current.selections:undefined}
    snapshot={...project(a),context,preview:preview(),panel,notice,canUndo:undoTarget===current,frozen:frozenReport,lens:viewLens??a.investment.lens}
    listeners.forEach(fn=>fn())
  }
  const unsub=decision.subscribe(publish)
  function write(next,label,commands=[]) {
    const prior=accepted()
    if(!commands.length && same([prior.work,prior.investment],[next.work,next.investment])) return false
    const result=decision.commit([...commands,{type:'financials',work:next.work,investment:next.investment}],label)
    if(result?.ok===false)throw new Error(result.error?.message??'The decision could not accept this change.')
    undoTarget=decision.getSnapshot()
    return true
  }
  function begin(id,label) {
    const base=clone(accepted())
    pending={base,baseIdentity:decision.getSnapshot(),id,label,ops:new Map(),raw:{},errors:{}}
    return pending
  }
  const api={
    getSnapshot:()=>snapshot,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)},
    setContext(partial){const next={...ctx,...structuredClone(partial)};if(!same(next,ctx)){ctx=next;publish()}},
    open(id='receipt',opener){if(!panels.includes(id))return; if(!panel)origin=opener??globalThis.document?.activeElement;panel=id;publish()},
    close(){panel=null;publish();const target=origin;origin=null;if(target?.isConnected)target.focus({preventScroll:true})},
    openSetup(){options.onOpenSetup?.()},
    openRack(){api.close();queueMicrotask(()=>options.onOpenRack?.())},
    acceptRack(changes) {
      const cur=accepted()
      try {
        const next=acceptRack(cur,{...cur.work,...changes})
        if(write(next,'Apply Human work'))notice='Review assumptions applied.'
      } catch(error){notice=error.message}
      publish()
    },
    setLens(id){if(Object.hasOwn(lenses,id)){viewLens=id;publish()}},
    acceptLens(){
      if(!viewLens || !Object.hasOwn(lenses,viewLens))return false
      const current=accepted(),id=viewLens
      if(id===current.investment.lens)return false
      viewLens=null
      try {write({work:current.work,investment:{...current.investment,lens:id}},'Use interpretive lens')}
      catch(error){viewLens=id;notice=error.message;publish();return false}
      notice=pending?'Lens saved. Compare the pending preview with the latest revision.':'Lens saved in the accepted scenario.'
      publish();return true
    },
    setPersona(value){options.onPersonaChange?.(value);api.setContext({persona:value})},
    edit(path,value,{raw,error,label='Edit scenario assumptions'}={}) {
      if(!pending)begin('custom',label)
      if(raw!==undefined)pending.raw[path]=raw
      else delete pending.raw[path]
      if(error) pending.errors[path]=error
      else {
        const saved=new Map(pending.ops)
        delete pending.errors[path];pending.ops.set(path,value)
        try {candidate(pending.base,pending.id,[...pending.ops])}
        catch {pending.ops=saved;pending.errors[path]='This value produces a workload outside the supported range. Enter a smaller value or leave it open.'}
      }
      notice='';publish()
    },
    editMany(entries,label='Edit scenario assumptions') {
      if(!pending)begin('custom',label)
      const saved=new Map(pending.ops)
      for(const [path,v] of entries){pending.ops.set(path,v);delete pending.raw[path];delete pending.errors[path]}
      try {candidate(pending.base,pending.id,[...pending.ops])}
      catch {pending.ops=saved;pending.errors[entries[0][0]]='These values produce a workload outside the supported range.'}
      notice='';publish()
    },
    stage(id) {
      if(!Object.hasOwn(presets,id) || pending)return false
      const p=presets[id];begin(id,p.label)
      for(const [k,v] of p.operations??[])pending.ops.set(k,v)
      notice='Preview ready. The accepted scenario is unchanged.';publish();return true
    },
    rebase(){
      if(!pending)return
      if(pending.base.investment.example!==accepted().investment.example){
        notice='This draft belongs to a different setup. Return to that setup or cancel the draft before editing this one.'
      }else{
        pending.base=clone(accepted());pending.baseIdentity=decision.getSnapshot();notice='Compared with the latest accepted revision.'
      }
      publish()
    },
    apply() {
      const p=preview()
      if(!p || p.stale || Object.keys(p.errors).length)return false
      const held=pending
      pending=null
      let changed
      try {changed=write(p,p.label,p.target?.commands??[])} catch(error) {pending=held;notice=error.message;publish();return false}
      if(p.full)viewLens=null
      notice=changed?'Changes applied to the scenario.':'The accepted assumptions are unchanged.'
      publish();return true
    },
    cancel(){pending=null;notice='Preview canceled. The accepted scenario is unchanged.';publish()},
    undo(){if(undoTarget!==decision.getSnapshot())return;decision.undo();undoTarget=undefined;notice='Restored the previous accepted scenario.';publish()},
    save(report){frozenReport=freeze(clone(report));notice='Saved a frozen copy for this visit.';publish()},
    dispose(){unsub();listeners.clear();disposed=true}
  }
  publish()
  return api
}
export const openingBaseline=id=>example(id)
