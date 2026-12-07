import {setups} from '../../study/engineering/setups.mjs'
import {isTopic,scenarioIds} from '../../study/field-location.mjs'
import {catalog,cellFor} from './catalog.ts'
import {failure,isRecord,success,type Result,type Scenario,type SetupRef} from './types.ts'

export function isSetup(value:unknown):value is SetupRef {
  return isRecord(value) && value.version===1 && Object.keys(value).length===4 &&
    scenarioIds.some(id=>id===value.example) && isTopic(value.topic) && (value.variant===0 || value.variant===1)
}

export function setupTurns(ref:SetupRef) {
  const d=setups[ref.example]
  return [...d.steps,d.variants[ref.variant].step]
}

export function matchesSetup(ref:SetupRef|undefined,investment:unknown) {
  const key=isRecord(investment)?investment.example:undefined
  return ref ? key==='guide/'+ref.example+'/'+ref.variant+'/v1' : !(typeof key==='string' && key.startsWith('guide/'))
}

// These are parallel decisions in one scenario. A turn is not a parent-child navigation edge.
export function setupFaces(s:Scenario,ref:SetupRef):Result<Scenario> {
  if(!isSetup(ref))return failure('format',s.area,'setup','Choose an available engineering scenario.','Open its preview again.')
  const next:Scenario={setup:{...ref},revision:s.revision,role:s.role,work:s.work,
    area:'use',comparison:'task',layouts:{},selections:{},paths:{}}
  for(const turn of setupTurns(ref)){
    const pair=catalog.pairs.get(turn.pair)
    if(!pair || !cellFor(pair,turn.outcome))return failure('outcome',s.area,'setup','A choice in this setup has changed.','Open the updated guide.')
    next.area=pair.area
    if(pair.area==='use')next.comparison=pair.id
    next.selections[pair.id]=turn.outcome
    next.paths[pair.area]=[]
  }
  return success(next)
}
