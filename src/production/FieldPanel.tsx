import {useSyncExternalStore} from 'react'
import {FieldGuide} from '../field/FieldGuide'
import {decisionScene} from '../../study/scene.mjs'
import {moneyTools} from './money'
import {currentView,requestView,watchView} from './view-state'
import {labCases} from './view-url'
import {session} from './session'
export default function FieldPanel() {
  const {store}=session(),route=useSyncExternalStore(watchView,currentView)
  const scenario=useSyncExternalStore(store.subscribe,store.getSnapshot)
  const d=decisionScene.describe()
  return <FieldGuide routedCase={route.case} onCaseChange={id=>{
    const item=labCases.find(c=>c===id)
    if(item&&currentView().view==='lab')requestView({...currentView(),case:item})
  }} areaId={d.area} pairId={d.comparison} outcomeId={d.outcomeId} activityId={route.method} audience={scenario.role}
    onPreviewReview={pace=>moneyTools().edit('work.pace',pace,{label:'Preview reply checking staffing'})}
    onEvidence={fieldEvidence=>moneyTools().setContext({fieldEvidence})}/>
}
