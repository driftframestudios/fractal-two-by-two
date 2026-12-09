import type {EngineeringPlan, ScenarioReading, guideReading as catalogReading} from '../../study/field-guide.mjs'
import type {Topic} from '../../study/field-location.mjs'
import {topicReading} from '../../study/field-reading.mjs'

type Reading = ReturnType<typeof catalogReading>

export function guideReading(scenario:ScenarioReading,topic:Topic):Reading {
  const reading=topicReading(topic)
  const [question,first,second,third,tools]=scenario.topics[topic]
  const sources=[...new Map([...reading.sources,...scenario.sources].map(r=>[r.url,r])).values()]
  return {scenario,topic:reading.name,question,steps:[first,second,third],tools,checks:reading.checks,sources,
    anchor:'field-'+scenario.id+'-'+topic}
}

// Only an explicit selection enters the report. An engineering plan carries no observed outcome.
export function engineeringPlan(reading:Reading):EngineeringPlan {
  const {scenario,topic:name,steps,question,tools,sources,anchor}=reading
  return {id:anchor,title:scenario.area+' · '+name,question,owner:scenario.owner,context:scenario.context,
    action:scenario.action,steps,tools,standing:'Proposed engineering plan',reading:'learn.html#'+anchor,
    sources:[...new Map([sources[0],scenario.sources[0],...scenario.paths].map(r=>[r.url,r])).values()]}
}
