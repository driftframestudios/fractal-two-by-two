export const labCases:readonly ['methods','sources','access','memory','burst','workflow','benchmark','release','workload']
export type LabCase=typeof labCases[number]
export function isLabMethod(id:unknown):id is string
export function fieldCaseFor(areaId:string,outcomeId?:string):LabCase
export function fieldCaseForActivity(areaId:string,outcomeId?:string,method?:string):LabCase
