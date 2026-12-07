import {initialInvestment,normalizeEditing,setupFor} from './contract.mjs'

// The receipt and funding comparison read one recurring service charge from the pilot.
export function setupBudget(example,variant,inputs={}) {
  const i=initialInvestment()
  i.example='guide/'+example+'/'+variant+'/v1'
  const s=setupFor(i)
  if(!s)throw new TypeError('Choose an available Engineering guide scenario and policy.')
  const a={...s.a,...s.choice.change,...inputs}
  i.lens='evidence/v1'
  i.operating={incoming:a.n,reviewShare:s.choice.all?100:a.share,cacheShare:null,
    inputTokens:null,outputTokens:null,inputPrice:null,outputPrice:null,
    retrievalShare:null,retrievalPrice:null,infrastructure:null,reviewMultiple:null,
    rateCard:s.name+' · example assumptions in USD',period:'Planning month'}
  Object.assign(i.human,{task:'Check one '+s.singular+' · '+s.choice.name,secondMinutes:null,secondRate:null})
  Object.assign(i.risk,{covered:null,eligible:null,observation:'',source:'',window:'',scope:'',
    dependency:s.choice.step.why,incidentSource:'',avoidedLow:null,avoidedHigh:null,lossPerDay:null,
    annualProgram:null,owner:s.owner,checkpoint:s.checkpoint})
  const funding=({setup,train,svc})=>({setup,training:train,recurring:svc,reserve:0,owner:s.owner})
  Object.assign(i.funding,{fundedHours:a.funded,baseline:funding(s.a),pilot:funding(a),
    rollout:funding({setup:null,train:null,svc:null}),principal:null,term:null,apr:null})
  Object.assign(i.change,{people:s.owner,process:s.choice.name,owner:s.owner,support:'',readiness:'',
    checkpoint:s.checkpoint,measure:'',hours:null,rate:a.price})
  return normalizeEditing({rate:a.price,pace:a.pace,monthly:null},i)
}

export function budgetInputs(work,investment) {
  const {operating:o,funding:f}=investment
  return {n:o.incoming,share:o.reviewShare,pace:work.pace,price:work.rate,funded:f.fundedHours,
    setup:f.pilot.setup,train:f.pilot.training,svc:f.pilot.recurring}
}
