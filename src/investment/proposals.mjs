import {initialInvestment,initialWork,normalizeEditing} from './contract.mjs'

export const presets={
  'review-pace/v1':{label:'Try 16 replies checked per paid hour',kind:'Proposal',summary:'Keep the sample of replies checked and reprice the time needed to complete it.',
    operations:[['work.pace',16],['human.basis','paid'],['human.unit','perHour'],['human.entry',null]]},
  'lower-model/v1':{label:'Try a lower-cost model',kind:'Proposal',summary:'Compare illustrative input and output prices at the same volume. Quality and latency still need a trial.',
    operations:[['operating.inputPrice',1],['operating.outputPrice',4]]},
  'stage-pilot/v1':{label:'Compare staged patching',kind:'Proposal',summary:'Choose a staged pilot and reserve one supported recovery rehearsal. Exposure stays open without incident evidence.',
    operations:[['risk.choice','pilot'],['change.accepted',true],['change.hours',8],['change.rate',100],['change.funding','additional']]},
  'review-queue/v1':{label:'Review queue',kind:'Full example',summary:'100,000 incoming requests and a 10% monthly review sample. Restore the complete opening example.'},
  'staged-patching/v1':{label:'Staged patching',kind:'Full example',summary:'Open the production coverage example with 16 effective reviews per paid hour and an unfunded pilot.'}
}
export function cubeEffect(id) {
  if(id==='review-queue/v1')return {area:'use',outcome:'review',label:'AI use cases · Review together',
    commands:[{type:'reset-example'},{type:'browse',area:'use'},{type:'replace',pair:'task'},{type:'select',outcome:'review'}]}
  if(id==='stage-pilot/v1' || id==='staged-patching/v1')return {area:'delivery',outcome:'plan',label:'Software delivery · Plan a rollout',
    commands:[...(id==='staged-patching/v1'?[{type:'reset-example'}]:[]),{type:'browse',area:'delivery'},{type:'select',outcome:'plan'}]}
  return null
}
export function example(id) {
  const investment=initialInvestment(),work=initialWork()
  if (id==='staged-patching/v1') {
    investment.example=id
    Object.assign(investment.human,{basis:'productive',unit:'minutes',entry:3,utilization:80})
    investment.lens='evidence/v1'
  }
  return normalizeEditing(work,investment)
}
export function readPath(root,path) {
  return path.split('.').reduce((a,k)=>a?.[k],root)
}
export function writePath(root,path,value) {
  const keys=path.split('.'),last=keys.pop()
  let parent=root
  for(const key of keys) {
    if (!Object.hasOwn(parent,key)) throw new Error('Unknown editable field')
    parent=parent[key]
  }
  if (!Object.hasOwn(parent,last)) throw new Error('Unknown editable field')
  parent[last]=value
}
export function candidate(base,id,operations) {
  const initial=presets[id]?.kind==='Full example' ? example(id):base
  const work={...initial.work},investment=structuredClone(initial.investment)
  for(const [path,value] of operations) {
    if(path.startsWith('work.')) writePath(work,path.slice(5),value)
    else writePath(investment,path,value)
  }
  if(Object.hasOwn(presets,id)) investment.lastProposal=id
  return normalizeEditing(work,investment)
}
export function materialErrors(work,i) {
  const errors={}
  if(i.human.unit==='minutes' && i.human.entry===0)errors['human.entry']='Enter a positive time per reply checked, or leave it open.'
  if(i.human.standing==='sample' && !i.human.source.trim())errors['human.source']='Name the source and window for this sample.'
  if(i.risk.coverageStanding==='observed' && !i.risk.source.trim())errors['risk.source']='Name the source for the supplied observation.'
  if(i.risk.incidentBasis==='records' && !i.risk.incidentSource.trim())errors['risk.incidentSource']='Name the evidence that supports avoided days.'
  if(i.risk.covered!==null && i.risk.eligible!==null && i.risk.covered>i.risk.eligible)
    errors['risk.covered']='Covered hosts cannot exceed in-scope hosts.'
  if(i.risk.incidentBasis!=='coverage' && i.risk.avoidedLow!==null && i.risk.avoidedHigh!==null && i.risk.avoidedLow>i.risk.avoidedHigh)
    errors['risk.avoidedHigh']='Enter an upper estimate at least as large as the lower estimate.'
  if(i.change.accepted) for(const k of ['people','process','owner','checkpoint','measure'])
    if(!i.change[k].trim()) errors['change.'+k]='Name this part of the work before accepting it.'
  return errors
}
