import {useRef,useSyncExternalStore} from 'react'
import {scenarioIds} from '../../study/field-location.mjs'
import {decisionScene} from '../../study/scene.mjs'
import {fundingComparison} from '../investment/funding.mjs'
import {acceptedTurns} from './setup-navigation'
import {budgetInputs} from '../investment/setup-budget.mjs'
import SetupPreview from '../setup/SetupPreview'
import {moneyTools} from './money'
import {session} from './session'
import {baseView} from './view-url'
import {currentView,requestView,watchView} from './view-state'

export default function SetupPanel(){
  const route=useSyncExternalStore(watchView,currentView)
  const {store}=session(),money=moneyTools()
  const accepted=useSyncExternalStore(store.subscribe,store.getSnapshot)
  const state=useSyncExternalStore(money.subscribe,money.getSnapshot)
  const opening=useRef(accepted)
  if(route.view!=='engineering'||!route.topic||!route.example||!route.setup)return null
  const {topic,example}=route
  const variant=route.setup==='alternative'?1:0
  const i=state.investment
  const projection=fundingComparison(accepted.work,{...i,funding:{...i.funding,months:3}}).pilot
  const current=accepted.setup && {...accepted.setup,inputs:budgetInputs(accepted.work,i),
    turns:acceptedTurns(accepted).map(t=>t.title),paidHours:projection.hours,extra:projection.extra,pilot:projection.total}
  const blocked=()=>{
    if(store.getSnapshot()!==opening.current)return 'The decision changed. Return to the guide and reopen the preview to compare with your latest setup.'
    if(money.getSnapshot().preview)return 'Apply or cancel the pending changes in Cost and funding before using a new setup.'
    if(decisionScene.hasWorkDraft())return 'Apply or cancel the unfinished Human work estimate before using a new setup.'
  }
  return <SetupPreview example={example} topic={topic} variant={variant} current={current}
    blocked={blocked()}
    change={(id,v)=>{
      const next=scenarioIds.find(item=>item===id)
      if(next)requestView({...route,example:next,setup:v?'alternative':'primary'})
    }}
    show={opener=>requestView({...route,demo:route.setup},opener)}
    back={()=>requestView({...route,setup:undefined})}
    apply={inputs=>{
      const issue=blocked()
      if(issue)return issue
      const result=store.dispatch({type:'apply-setup',setup:{version:1,example,variant,topic},inputs})
      if(!result.ok)return result.error.message
      // The decision store just wrote the history entry. Complete it with the resulting surface.
      requestView(baseView(route),undefined,true)
      requestAnimationFrame(()=>{
        const target=document.querySelector<HTMLButtonElement>(route.stage==='showcase'?
          '.showcase-strip .handle':'.accepted-setup [data-edit-setup]')
        target?.focus({preventScroll:true})
        document.getElementById('decision-stage')?.scrollIntoView({block:'start'})
      })
    }}/>
}
