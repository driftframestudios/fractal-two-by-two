import type {Topic,Example} from './field-location.mjs'
type Item=[string,string]
export interface Resource {title:string;url:string;use:string;standing:string}
interface Scenario {id:Example;area:string;action:string;question:string;context:string;owner:string}
export interface ScenarioReading extends Scenario {paths:Resource[];sources:Resource[];topics:Record<Topic,[string,Item,Item,Item,string]>}
export function scenarioReading(example:Example):ScenarioReading
export interface EngineeringPlan {
  id:string;title:string;question:string;owner:string;context:string;action:string
  steps:Item[];tools:string;standing:string;reading:string;sources:Resource[]
}
export const scenarios:Readonly<Record<Example,Scenario>>
export function guideReading(example:Example,topic:Topic):{
  scenario:ScenarioReading;topic:string;question:string;steps:Item[];tools:string;checks:Item[];sources:Resource[];anchor:string
}
export function engineeringPlan(example:Example,topic:Topic):EngineeringPlan
export function cubeActivity(area:string,outcome?:string,method?:string):{
  task:string;term:string;context:string;method:{name:string;fit:string;alternative:string;proof:string}
  technology:{name:string;source:string;url:string}
}|undefined
