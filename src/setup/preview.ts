import {setups,type SetupDefinition,type SetupInputs} from '../../study/engineering/setups.mjs'
import {humanWork} from '../investment/model.mjs'
import {fundingComparison} from '../investment/funding.mjs'
import {setupBudget,type BudgetInputs} from '../investment/setup-budget.mjs'
import {turnFace} from './projection'

export type Variant=0|1
export interface CurrentSetup {
  example:string;variant:Variant;inputs?:BudgetInputs
  turns?:string[];paidHours?:number|null;extra?:number|null;pilot?:number|null
}
export type Field=keyof SetupInputs
export type Drafts=Record<string,string>
const fields=(a:SetupInputs)=>Object.keys(a) as Field[]

// Price both policies against the same edited workload. A field that defines
// the policy, such as mandatory sign-off, keeps its own draft for each policy.
export function fieldKey(c:SetupDefinition,v:Variant,k:Field) {
  const local=c.variants.some(choice=>Object.hasOwn(choice.change,k)||k==='share'&&choice.all)
  return [c.id,local?v:'common',k].join('/')
}
export function startingDrafts(current?:CurrentSetup) {
  const result:Drafts={}
  if(current?.inputs) {
    const c=setups[current.example]
    for(const k of fields(c.a))result[fieldKey(c,current.variant,k)]=String(current.inputs[k]??'')
  }
  return result
}
export function complete(a?:BudgetInputs):a is SetupInputs {
  return !!a&&Object.values(a).every(value=>value!==null)&&a.pace!==null&&a.pace>0
}
export function readDraft(c:SetupDefinition,v:Variant,drafts:Drafts) {
  const choice=c.variants[v],inputs={...c.a,...choice.change}
  const raw={} as Record<Field,string>,errors:Partial<Record<Field,string>>={}
  for(const k of fields(inputs)) {
    const entry=drafts[fieldKey(c,v,k)]??String(inputs[k])
    raw[k]=k==='share'&&choice.all?'100':entry
    const n=Number(raw[k])
    if(!raw[k].trim()||!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER)
      errors[k]='Enter a number of zero or more.'
    else if(k==='pace'&&n===0)errors[k]='Enter a pace above zero.'
    else if(k==='share'&&n>100)errors[k]='Choose a share from 0% to 100%.'
    else inputs[k]=n
  }
  return {inputs,raw,errors,valid:!Object.keys(errors).length}
}

export const routeFor=(c:SetupDefinition,v:Variant)=>[...c.steps,c.variants[v].step].map(turnFace)
export function estimate(c:SetupDefinition,v:Variant,a:SetupInputs) {
  const {work,investment}=setupBudget(c.id,v,a)
  const human=humanWork(work,investment),{pilot}=fundingComparison(work,investment)
  return {inputs:a,human,pilot}
}
export type Estimate=ReturnType<typeof estimate>
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:0})
export function count(value:number|null) {
  return value===null?'Open':value>0&&value<1?'Under 1':number.format(value)
}
export function volume(c:SetupDefinition,n:number|null) {
  return count(n)+' '+(n!==null&&Math.round(n)===1?c.singular:c.unit)
}
