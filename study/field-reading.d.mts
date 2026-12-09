import type {Topic} from './field-location.mjs'
import type {guideReading} from './field-guide.mjs'
export function topicReading(topic:Topic):Pick<ReturnType<typeof guideReading>,'checks'|'sources'> & {name:string}
export function cubeActivity(area:string,outcome?:string,method?:string):{
  task:string;term:string;context:string;method:{name:string;fit:string;alternative:string;proof:string}
  technology:{name:string;source:string;url:string}
}|undefined
