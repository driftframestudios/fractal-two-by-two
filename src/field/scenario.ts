import type {Example} from '../../study/field-location.mjs'
import type {ScenarioReading} from '../../study/field-guide.mjs'

declare const __GUIDE_MENU__:Record<Example,{area:string;action:string;url:string}>
export const scenarios=__GUIDE_MENU__

type Entry='loading'|'failed'|'retry-failed'|ScenarioReading
const readings=new Map<Example,Entry>()
const listeners=new Set<()=>void>()
export const readingFor=(id:Example)=>readings.get(id)
export function watchReadings(fn:()=>void){
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}

// Each response can update only its own entry. Navigation owns the active ID.
export function loadScenario(id:Example,retry=false) {
  const current=readings.get(id)
  if(current && !(retry && (current==='failed' || current==='retry-failed')))return
  function publish(entry:Entry){
    readings.set(id,entry)
    for(const fn of listeners)fn()
  }
  publish('loading')
  void fetch(scenarios[id].url,{cache:retry?'reload':'default'}).then(async response=>{
    if(!response.ok)throw new Error('Scenario unavailable')
    const data:ScenarioReading=await response.json()
    if(data.id!==id || !data.topics)throw new Error('Scenario mismatch')
    publish(data)
  }).catch(()=>publish(retry?'retry-failed':'failed'))
}
