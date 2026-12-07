export type FieldValues=Record<string,string>
export interface FieldControl {id:string;label:string;options:[string,string][];when?:(values:FieldValues)=>boolean}
export interface FieldTable {caption:string;columns:string[];rows:string[][]}
export interface FieldResult {claim:string;facts:[string,string][];tables:FieldTable[];trace:string[];next:string;sharedHtml?:string}
export interface FieldRecord {id:string;title:string;summary:string;owner:string;assumptions:string;technical:string;controls:FieldControl[]}
export interface FieldResource {title:string;url:string;use:string;standing:string}
export interface FieldEvidence {id:string;title:string;claim:string;owner:string;assumptions:string;conditions:string[];evidenceUrl:string;sourceUrl:string;standing:string;facts:[string,string][];tables:FieldTable[];trace:string[];next:string;sharedReading?:string}
export interface FieldExample {id:string;task:string;term:string;context:string;methodId:string;method:{name:string;fit:string;alternative:string;proof:string;reference:string;url:string};technology:{name:string;fit:string;alt:string;check:string;source:string;url:string}}
export const fieldCases: Record<string,FieldRecord>
export function fieldCaseFor(areaId:string,outcomeId?:string):string
export function fieldDefaults(id:string,areaId?:string,outcomeId?:string):FieldValues
export function fieldSettings(id:string,values:FieldValues):FieldValues
export function fieldContext(areaId:string,outcomeId?:string,pairId?:string,activityId?:string):{id:string;title:string;summary:string;owner:string;proof:string;technical:string;examples:FieldExample[];href:string}
export function resourcesFor(id:string,values:FieldValues):FieldResource[]
export function runFieldCase(id:string,values:FieldValues):FieldResult
export function fieldEvidence(id:string,values:FieldValues,result?:FieldResult):FieldEvidence
export function staticFieldReading(depth?:'learning'|'technical'|'developer'):string
