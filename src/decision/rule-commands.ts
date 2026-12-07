import {catalog} from './catalog.ts'
import {setupTurns} from './setup.ts'
import {frameAt, reduceScenario} from './reducer.ts'
import {admitRule, mapRule, type Rule} from './rules.ts'
import {failure, isRecord, success, type Result, type Scenario} from './types.ts'

export function applyRule(s:Scenario,raw:unknown):Result<Scenario> {
  const admitted=admitRule(raw)
  if(!admitted.ok)return {...admitted,error:{...admitted.error,area:s.area}}
  const rule=admitted.value, mapping=mapRule(rule), from=frameAt(s)
  let next=s, pair=from.pair
  if(mapping.kind==='tile') {
    const area=reduceScenario(next,{type:'browse',area:mapping.area})
    if(!area.ok)return area
    next=area.value
    if(mapping.area==='use') {
      const swapped=reduceScenario(next,{type:'replace',pair:mapping.pair})
      if(!swapped.ok)return swapped
      next=swapped.value
    }
    const selected=reduceScenario(next,{type:'select',outcome:mapping.outcome})
    if(!selected.ok)return selected
    next=selected.value;pair=mapping.pair
  } else {
    const selections={...next.selections};delete selections[from.pair];next={...next,selections}
  }
  // A rule that spans several squares can be the only reading of a setup turn.
  // Keep it on that turn when a new rule maps to a different comparison.
  const rules={...next.rules}
  const isSetupTurn=s.setup && setupTurns(s.setup).some(t=>t.pair===from.pair)
  if(from.pair!==pair && !isSetupTurn)delete rules[from.pair]
  rules[pair]=rule
  return success({...next,rules})
}
export function reflectCubeChoice(s:Scenario,pair:string,choice:string):Scenario {
  const current=s.rules?.[pair]
  if(!current)return s
  const match=mapRule(current)
  if(match.kind==='tile' && match.pair===pair && match.outcome===choice)return s
  const rules={...s.rules};delete rules[pair]
  return {...s,rules}
}
export function admitScenarioRules(raw:unknown,s:Scenario):Result<Scenario> {
  if(raw===undefined)return success(s)
  if(!isRecord(raw) || Object.keys(raw).length>catalog.pairs.size) return failure('rule',s.area,'rules','The saved rule collection is invalid.','Keep this decision and open a complete rule export.')
  const rules:Record<string,Rule>={}, selections={...s.selections}, current=frameAt(s)
  for(const [id,value] of Object.entries(raw)) {
    const pair=catalog.pairs.get(id)
    if(!pair)return failure('rule',s.area,'rules.'+id,'The face for this rule is unavailable.','Choose an available face or keep your current decision.')
    const r=admitRule(value)
    if(!r.ok)return {...r,error:{...r.error,area:pair.area,field:'rules.'+id+'.'+r.error.field}}
    const m=mapRule(r.value)
    const mapped=m.kind==='tile'?m.outcome:undefined
    if((m.kind==='tile' && m.pair!==id) || (current.pair===id && current.outcome!==mapped)) {
      return failure('rule',pair.area,'rules.'+id,'The saved rule and the selected square do not agree.','Use a complete export of the accepted decision.')
    }
    rules[id]=r.value
    if(mapped)selections[id]=mapped
    else delete selections[id]
  }
  return success({...s,rules,selections})
}
