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
