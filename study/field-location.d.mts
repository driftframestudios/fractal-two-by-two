export type Topic='methods'|'sources'|'precision'|'recall'|'benchmark'|'llm'|'access'|'memory'|'burst'|'workflow'|'release'|'workload'
export const topicNames:Readonly<Record<Topic,string>>
export const scenarioIds:readonly ['custody','claims','receipts','knowledge','software','manufacturing','service','procurement','infrastructure']
export type Example=typeof scenarioIds[number]
export function isGuideMethod(id:unknown):id is string
export function isTopic(id:unknown):id is Topic
export function guideTopic(area:string,outcome?:string,method?:string):Topic
export function guideExample(topic:Topic,area?:string,outcome?:string,method?:string):Example
