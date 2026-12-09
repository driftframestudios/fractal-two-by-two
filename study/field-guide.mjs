import {paths} from './engineering/paths.mjs'
import {practice} from './engineering/practice.mjs'
import {systems} from './engineering/systems.mjs'
import {operations} from './engineering/operations.mjs'
import {guideReading as read,engineeringPlan as plan} from '../src/field/reading.ts'
export {topicReading} from './field-reading.mjs'

export const scenarios=Object.fromEntries([...practice,...systems,...operations].map(s=>[s.id,s]))

export function scenarioReading(example) {
  const {references,...item}=scenarios[example]
  return {...item,paths:paths[example],sources:references.map(([title,url,use])=>({title,url,use,standing:'Scenario reference'}))}
}
export function guideReading(example,topic) {
  return read(scenarioReading(example),topic)
}
export function engineeringPlan(example,topic) {
  return plan(guideReading(example,topic))
}
