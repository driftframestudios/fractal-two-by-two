import {topicNames,type Example} from '../../study/field-location.mjs'
import type {ScenarioReading} from '../../study/field-guide.mjs'
import {isRecord} from '../decision/types.ts'

const text = (v:unknown):v is string => typeof v === 'string' && v.trim().length > 0
function link(v:unknown) {
  if (!text(v)) return false
  try {return new URL(v).protocol === 'https:'}
  catch {return false}
}

// Name the first unusable field for the author. The browser shows only recovery actions.
export function decodeReading(id:Example, raw:unknown):{reading:ScenarioReading}|{field:string} {
  if (!isRecord(raw) || raw.id !== id) return {field:'id'}
  for (const field of ['area','action','owner','question','context']) {
    if (!text(raw[field])) return {field}
  }
  if (!isRecord(raw.topics)) return {field:'topics'}
  for (const topic of Object.keys(topicNames)) {
    const row = raw.topics[topic]
    const field = 'topics.' + topic
    if (!Array.isArray(row) || row.length !== 5 || !text(row[0]) || !text(row[4])) return {field}
    for (let index = 1; index <= 3; index++) {
      const step:unknown = row[index]
      if (!Array.isArray(step) || step.length !== 2 || !text(step[0]) || !text(step[1])) return {field:field+'.step'+index}
    }
  }
  for (const group of ['sources','paths']) {
    const items = raw[group]
    if (!Array.isArray(items) || !items.length) return {field:group}
    for (const [index,item] of items.entries()) {
      const field = group+'.'+index
      if (!isRecord(item) || !link(item.url)) return {field:field+'.url'}
      for (const key of ['title','use','standing']) {
        if (!text(item[key])) return {field:field+'.'+key}
      }
    }
  }
  return {reading:raw as unknown as ScenarioReading}
}
