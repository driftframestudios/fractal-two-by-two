import {diagnose,requestDeadline} from '../production/recovery.ts'
import type {Example} from '../../study/field-location.mjs'
import type {ScenarioReading} from '../../study/field-guide.mjs'
import {decodeReading} from './reading-contract.ts'

declare const __GUIDE_MENU__:Record<Example,{area:string;action:string;url:string}>
export const scenarios=__GUIDE_MENU__

type Cause = {code:'http';status:number} | {code:'timeout'|'network'|'json'|'reading'}
function failed(cause:Cause, retry:boolean) {
  diagnose('scenario',cause.code,cause.code==='http'?cause.status:undefined)
  const action = cause.code==='reading' || cause.code==='json' || (cause.code==='http' && cause.status===404)
    ? 'choose' : 'retry'
  return {state:'failed',cause,action,retry} as const
}

type Entry = {state:'loading'} | ReturnType<typeof failed> | {state:'ready';reading:ScenarioReading}
const readings=new Map<Example,Entry>()
const listeners=new Set<()=>void>()
export const readingFor=(id:Example)=>readings.get(id)
export function watchReadings(fn:()=>void){
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}

async function requestReading(id:Example,retry:boolean):Promise<Entry> {
  let raw:unknown
  try {
    const response=await fetch(scenarios[id].url,{cache:retry?'reload':'default',signal:AbortSignal.timeout(requestDeadline)})
    if(!response.ok)return failed({code:'http',status:response.status},retry)
    raw=await response.json()
  } catch (error) {
    if(error instanceof DOMException && error.name==='TimeoutError')return failed({code:'timeout'},retry)
    return failed({code:error instanceof SyntaxError?'json':'network'},retry)
  }
  const result=decodeReading(id,raw)
  return 'reading' in result ? {state:'ready',reading:result.reading} : failed({code:'reading'},retry)
}

// Each response can update only its own entry. Navigation owns the active ID.
export function loadScenario(id:Example,retry=false) {
  const current=readings.get(id)
  if(current && !(retry && current.state==='failed'))return
  const publish=(entry:Entry)=>{
    readings.set(id,entry)
    for(const fn of listeners)fn()
  }
  const request=requestReading(id,retry)
  void request.then(publish,()=>publish(failed({code:'reading'},retry)))
  publish({state:'loading'})
}
