// Only the route vocabulary ships with the cube. The guide owns the full readings.
export const topicNames={
  methods:'What to build', sources:'Search', precision:'Precision at top N', recall:'Recall at top N',
  benchmark:'Benchmark', llm:'LLM operations', access:'Access and approval', memory:'Memory',
  burst:'Performance and scale', workflow:'Orchestration', release:'Release and recovery', workload:'Review workload'
}
export const scenarioIds=['custody','claims','receipts','knowledge','software','manufacturing','service','procurement','infrastructure']
const assignments={
  use:{default:'methods'},model:{default:'methods',group:'release',reserve:'burst',call:'sources',batch:'burst'},
  data:{default:'sources',brief:'memory',combine:'workflow'},access:{default:'access'},retrieval:{default:'sources'},governance:{default:'access'},
  scale:{default:'burst'},eval:{default:'benchmark',sample:'workload',stage:'release'},delivery:{default:'release',plan:'workflow'}
}
const methodTopics={
  rules:'methods',predict:'methods',detect:'methods',draft:'llm',retrieval:'sources',memory:'memory',cache:'burst',
  flow:'workflow',durable:'workflow',models:'burst',share:'burst',tools:'workflow',access:'access',isolate:'access',
  judge:'benchmark',release:'release',benchmark:'benchmark',workload:'workload',harness:'benchmark',handoff:'workflow',baseline:'benchmark',labor:'workload'
}
export const isGuideMethod=id=>typeof id==='string' && Object.hasOwn(methodTopics,id)
export const isTopic=id=>typeof id==='string' && Object.hasOwn(topicNames,id)
export function guideTopic(area,outcome,method) {
  if(area==='retrieval' && method==='benchmark') {
    if(outcome==='find')return 'recall'
    if(outcome==='cite')return 'precision'
  }
  if(isGuideMethod(method))return methodTopics[method]
  const map=Object.hasOwn(assignments,area)?assignments[area]:assignments.use
  return Object.hasOwn(map,outcome)?map[outcome]:map.default
}
const topicExamples={methods:'custody',sources:'knowledge',precision:'knowledge',recall:'knowledge',benchmark:'software',llm:'service',
  access:'procurement',memory:'service',burst:'infrastructure',workflow:'receipts',release:'software',workload:'manufacturing'}
export function guideExample(topic,area,outcome,method) {
  if(area==='delivery')return 'software'
  if(area==='retrieval')return 'knowledge'
  if(area==='scale')return 'infrastructure'
  if(outcome==='rules'||outcome==='audit')return 'custody'
  if(outcome==='lead')return 'procurement'
  if(outcome==='spot'||outcome==='sample'||(outcome==='review' && method!=='retrieval' && (method||topic==='methods')))return 'service'
  if(method==='predict'||outcome==='route')return 'claims'
  if(method==='detect')return 'manufacturing'
  return topicExamples[topic]
}
