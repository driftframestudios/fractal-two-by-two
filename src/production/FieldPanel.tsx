import {useSyncExternalStore} from 'react'
import {FieldGuide} from '../field/FieldGuide'
import {decisionScene} from '../../study/scene.mjs'
import {moneyTools} from './money'
import {session} from './session'
export default function FieldPanel() {
  const {store}=session()
  const scenario=useSyncExternalStore(store.subscribe,store.getSnapshot)
  const d=decisionScene.describe()
  return <FieldGuide areaId={d.area} pairId={d.comparison} outcomeId={d.outcomeId} activityId={d.activityId} audience={scenario.role}
    onPreviewReview={pace=>moneyTools().edit('work.pace',pace,{label:'Preview review staffing'})}
    onEvidence={fieldEvidence=>moneyTools().setContext({fieldEvidence})}/>
}
