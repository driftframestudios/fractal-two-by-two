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
  return <FieldGuide topic={route.topic} example={route.example} method={route.method} area={area} outcome={outcomeId}
    local={decisionScene.caseActivity(route.method)}
    preview={()=>requestView({...route,setup:context.setup?.example===route.example && context.setup?.variant===1?'alternative':'primary'})}
    change={selection=>requestView({...route,...selection})}
    selected={context.engineeringPlan} select={engineeringPlan=>store.setContext({engineeringPlan})}/>
}
