// The cube can address a lab reading before the interactive examples are downloaded.
export const labCases=['methods','sources','access','memory','burst','workflow','benchmark','release','workload']
const assignments={
  use:{default:'methods',review:'methods',audit:'methods',lead:'methods'},
  model:{default:'methods',group:'release',reserve:'burst',call:'sources',batch:'burst'},
  data:{default:'sources',brief:'memory',combine:'workflow'},access:{default:'access'},retrieval:{default:'sources'},governance:{default:'access'},
  scale:{default:'burst'},eval:{default:'benchmark',sample:'workload',stage:'release'},delivery:{default:'release',plan:'workflow'}
}
// A null entry uses the comparison's own case. Only public, authored methods belong in a link.
const methodCases={
  rules:null,predict:null,detect:null,draft:null,retrieval:'sources',memory:'memory',cache:'burst',
  flow:'workflow',durable:null,models:null,share:'burst',tools:'workflow',access:'access',isolate:'access',
  judge:'release',release:'release',benchmark:'benchmark',workload:null,harness:'release',handoff:null,baseline:null,labor:'workload'
}
export const isLabMethod=id=>typeof id==='string' && Object.hasOwn(methodCases,id)
export function fieldCaseFor(areaId,outcomeId) {
  const map=Object.hasOwn(assignments,areaId)?assignments[areaId]:assignments.use
  return Object.hasOwn(map,outcomeId)?map[outcomeId]:map.default
}
export function fieldCaseForActivity(areaId,outcomeId,method) {
  return (isLabMethod(method) && methodCases[method]) || fieldCaseFor(areaId,outcomeId)
}
