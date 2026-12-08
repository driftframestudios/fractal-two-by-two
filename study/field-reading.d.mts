import type {Topic} from './field-location.mjs'
import type {ScenarioReading,EngineeringPlan,guideReading as catalogReading} from './field-guide.mjs'
export function guideReading(scenario:ScenarioReading,topic:Topic):ReturnType<typeof catalogReading>
export function engineeringPlan(reading:ReturnType<typeof catalogReading>):EngineeringPlan
export function cubeActivity(area:string,outcome?:string,method?:string):{
  task:string;term:string;context:string;method:{name:string;fit:string;alternative:string;proof:string}
  technology:{name:string;source:string;url:string}
}|undefined
