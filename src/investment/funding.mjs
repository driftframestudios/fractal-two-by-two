import {product,quotient} from './contract.mjs'
import {humanWork,sumKnown} from './model.mjs'

export const lenses={
  'reliability/v1':{label:'Service reliability',question:'How would the team recover if the next maintenance window goes badly?',first:'checkpoint'},
  'finance/v1':{label:'Financial exposure',question:'How many avoided outage days would pay for the program?',first:'impact'},
  'evidence/v1':{label:'Evidence and controls',question:'Which systems were measured, and what still needs incident evidence?',first:'observation'},
  'adoption/v1':{label:'People and adoption',question:'Who will change how they work, and what support have they tried?',first:'people'}
}
export const stages={baseline:'Baseline',pilot:'Pilot',rollout:'Rollout'}
// Fund primary review first. Route only the declared share through an additional
// pass. Pricing the remaining hours at the corresponding stage's rate avoids a
// blended rate that would hide the actual funding gap.
function allocate(h,workRate,secondRate,capacity) {
  if (h.totalHours===0) return {gap:0,extra:0,knownExtra:0}
  const firstGap=h.hours===0?0:h.hours===null||capacity===null ? null:Math.max(0,h.hours-capacity)
  const remaining=capacity===0?0:capacity===null||h.hours===null ? null:Math.max(0,capacity-h.hours)
  const secondGap=h.secondHours===0 ? 0:remaining===null||h.secondHours===null ? null:Math.max(0,h.secondHours-remaining)
  const a=product(firstGap,workRate),b=product(secondGap,secondRate)
  const gap=h.totalHours===null||capacity===null ? null:Math.max(0,h.totalHours-capacity)
  return {gap,extra:gap===0?0:a===null||b===null?null:a+b,knownExtra:(a??0)+(b??0)}
}
export function fundingComparison(work,investment) {
  const f=investment.funding, result={}
  for (const id of Object.keys(stages)) {
    const cfg=f[id], base=id==='baseline', scale=id==='rollout' ? f.rolloutShare : 100
    const source={...investment,
      operating:{...investment.operating,incoming:product(investment.operating.incoming,scale,0.01)},
      human:base?{...investment.human,basis:'paid',unit:'perHour',entry:null,secondShare:0}:investment.human}
    const pace=investment.example==='staged-patching/v1'?16:20
    const w=base?{...work,pace}:work,h=humanWork(w,source)
    const {gap,extra,knownExtra}=allocate(h,w.rate,source.human.secondRate,f.fundedHours)
    const c=investment.change, applies=!base && c.accepted
    const workValue=applies ? product(c.hours,c.rate):0
    const extraWork=applies && c.funding==='additional' ? workValue : 0
    const lines=[
      {label:'Implementation',value:cfg.setup,detail:'One time'},
      {label:'Training',value:cfg.training,detail:'One time'},
      {label:'Reply checking staffing above funded time',value:product(extra,f.months),known:product(knownExtra,f.months),detail:'All months'},
      {label:'Recurring service',value:product(cfg.recurring,f.months),detail:'All months'},
      {label:'Accepted change work',value:extraWork,detail:applies && c.funding==='funded'?'Covered by its named allocation':'One time'},
      {label:'Reserve',value:cfg.reserve,detail:'Held separately on the same horizon'}]
    const amount=sumKnown(lines)
    const margin=f.monthlyBenefit===null||extra===null||cfg.recurring===null?null:f.monthlyBenefit-extra-cfg.recurring
    const upfront=sumKnown([lines[0],lines[1],lines[4],lines[5]]).total
    result[id]={...amount,lines,hours:h.totalHours,funded:f.fundedHours,gap,extra,workValue,extraWork,
      months:f.months,owner:cfg.owner,monthlyWorkValue:h.totalCost,payback:quotient(upfront,margin),scale}
  }
  return result
}
// Level end-of-month payments. The principal finances part of the purchase;
// only borrowing cost adds to its underlying cost.
export function financing(f,initiative) {
  const {principal:p,term:n,apr}=f
  if (!f.finance) return null
  let payment=null
  if(p===0) payment=0
  else if(p!==null && n>0 && apr!==null) {
    const r=apr/1200
    payment=r===0?p/n : p*r/(-Math.expm1(-n*Math.log1p(r)))
  }
  const payments=product(payment,n)
  const interest=payments===null || p===null?null:Math.max(0,payments-p)
  return {principal:p,term:n,apr,payment,payments,interest,withInterest:initiative===null || interest===null?null:initiative+interest}
}
