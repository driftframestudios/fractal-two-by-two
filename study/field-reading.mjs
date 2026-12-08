import {activities} from './activities.mjs'
import {methods} from './methods.mjs'
import {technology} from './technology.mjs'
import {topicNames} from './field-location.mjs'
import {fieldSources} from './field-sources.mjs'
import {topics} from './engineering/topics.mjs'

export function cubeActivity(area,outcome,method) {
  if(!method || !outcome)return
  const key=area==='use' && outcome==='trace'?'traceStep':outcome
  const match=activities[key]?.find(row=>row[2]===method)
  if(match)return {task:match[0],term:match[1],context:match[3],method:methods[method],technology:technology[method]}
}

export function topicReading(topic) {
  const entry=topics[topic]
  return {name:topicNames[topic],checks:entry.checks,sources:entry.sources.map(key=>fieldSources[key])}
}
export function guideReading(scenario,topic) {
  const reading=topicReading(topic)
  const [question,first,second,third,tools]=scenario.topics[topic]
  const sources=[...new Map([...reading.sources,...scenario.sources].map(r=>[r.url,r])).values()]
  return {scenario,topic:reading.name,question,steps:[first,second,third],tools,checks:reading.checks,sources,
    anchor:'field-'+scenario.id+'-'+topic}
}

// Only an explicit selection enters the report. An engineering plan carries no observed outcome.
export function engineeringPlan(reading) {
  const {scenario,topic:name,steps,question,tools,sources,anchor}=reading
  return {id:anchor,title:scenario.area+' · '+name,question,owner:scenario.owner,context:scenario.context,
    action:scenario.action,steps,tools,standing:'Proposed engineering plan',reading:'learn.html#'+anchor,
    sources:[...new Map([sources[0],scenario.sources[0],...scenario.paths].map(r=>[r.url,r])).values()]}
}
