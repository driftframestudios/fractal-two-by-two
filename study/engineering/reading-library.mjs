import {scenarioFaces} from './scenario-faces.mjs'
import {toolNotes} from './tool-notes.mjs'
import {setups} from './setups.mjs'

// Match a complete decision, never a position on screen. Two comparisons use the same outcome ID.
export function turnReading(example,pair,outcome) {
  const key=pair+'/'+outcome
  const entries=scenarioFaces[example]?.[key]
  if(!entries)throw new Error('Missing decision example for '+example+' · '+key)
  const cases=Object.entries(scenarioFaces).flatMap(([id,turns])=>{
    if(id===example || !turns[key])return []
    const plan=setups[id]
    const variant=plan.variants.findIndex(v=>v.step.pair===pair && v.step.outcome===outcome)
    return [{id,name:plan.name,variant:Math.max(0,variant),readings:turns[key]}]
  })
  const activities=Object.fromEntries(Object.entries(entries).map(([id,entry])=>{
    const [fit,url]=toolNotes[entry.values[2]]
    return [id,{...entry,fit,url}]
  }))
  return {example,name:setups[example].name,activities,cases}
}
