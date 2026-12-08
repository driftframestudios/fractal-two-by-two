import {useSyncExternalStore} from 'react'
import {FieldGuide} from '../field/FieldGuide'
import {decisionScene} from '../../study/scene.mjs'
import {moneyTools} from './money'
import {currentView,requestView,watchView} from './view-state'

export default function FieldPanel() {
  const route=useSyncExternalStore(watchView,currentView)
  const store=moneyTools()
  const {context}=useSyncExternalStore(store.subscribe,store.getSnapshot)
  if(route.view!=='engineering'||!route.topic||!route.example)return null
  const {area,outcomeId}=decisionScene.describe()
  const policy=context.setup?.example===route.example && context.setup?.variant===1?'alternative':'primary'
  return <FieldGuide topic={route.topic} example={route.example} method={route.method} area={area} outcome={outcomeId}
    local={decisionScene.caseActivity(route.method)}
    show={opener=>requestView({...route,demo:policy},opener)}
    preview={()=>requestView({...route,setup:policy})}
    change={selection=>requestView({...route,...selection})}
    selected={context.engineeringPlan} select={engineeringPlan=>store.setContext({engineeringPlan})}/>
}
