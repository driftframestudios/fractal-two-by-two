import {areas,comparisons,swatches} from './copy.mjs'
import {project} from './matrix.mjs'
import {setupBudget} from '../src/investment/setup-budget.mjs'
import {guideWords,tours} from './guide-words.mjs'
import {setups} from './engineering/setups.mjs'
import {turnReading} from './engineering/reading-library.mjs'

// A demonstration borrows the scenario’s decisions. Funding drafts stay with the open preview.
export function demonstration({example,variant}) {
  if (!example) return tours.find(t=>t.id==='work')
  const plan=setups[example], policy=plan.variants[variant]
  const turns=[...plan.steps,policy.step].map(t=>({...t,...turnReading(example,t.pair,t.outcome)}))
  const unit={example,name:plan.name,owner:plan.owner,checkpoint:plan.checkpoint,policy:policy.name,
    unit:plan.unit,singular:plan.singular,work:plan.work,turns}
  const {work}=setupBudget(example,variant)
  return {id:'scenario',question:guideWords.scenario(plan.name,policy.name),steps:turns.map((turn,i)=>{
    const comparison=comparisons[turn.pair]
    const area=comparison?'use':turn.pair
    const face=comparison??areas[area]
    const order=Object.keys(face.choices)
    const tiles=project(face).cells.map(c=>({tone:swatches[order.indexOf(c.id)],selected:c.id===turn.outcome}))
    return {id:'scenario-'+(i+1),area,turn,unit,work,tiles,
      title:face.choices[turn.outcome][0],caption:turn.why}
  })}
}
