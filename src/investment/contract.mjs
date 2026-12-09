import {InputIssue} from './recovery.ts'
// Visitor-owned assumptions. USD amounts carry their period in their field definition.
// Small receiving adapter for the Apache-2.0 Studio contract, source and differences in REUSE.md.
import {setups} from '../../study/engineering/setups.mjs'

const guideExamples=new Map(Object.values(setups).flatMap(s=>s.variants.map((choice,variant)=>
  ['guide/'+s.id+'/'+variant+'/v1',{...s,choice,variant}])))
export const setupFor=investment=>guideExamples.get(investment.example)

export const VERSION = 1
export const initialWork = () => ({rate:100, pace:20, monthly:10000})
export const initialInvestment = () => ({
  version:VERSION, example:'review-queue/v1', lastProposal:'', lens:'reliability/v1',
  operating:{incoming:100000, reviewShare:10, cacheShare:20, inputTokens:1000, outputTokens:250,
    inputPrice:3, outputPrice:12, retrievalShare:100, retrievalPrice:1, infrastructure:400, reviewMultiple:2,
    rateCard:'Illustrative USD rate card', period:'Planning month'},
  human:{basis:'paid', unit:'perHour', entry:null, utilization:100, task:'Check one drafted answer before release',
    standing:'estimate', source:'Planning assumption supplied for this example',
    secondShare:0, secondMinutes:6, secondRate:100},
  risk:{coverageStanding:'illustrative', covered:82, eligible:100, observation:'In-scope production hosts with a patch record inside the maintenance window',
    source:'Illustrative maintenance register', window:'June inventory and maintenance window', scope:'Production hosts in the pilot inventory',
    dependency:'Service owners need an approved maintenance window and a verified recovery point.',
    incidentBasis:'coverage', incidentSource:'Illustrative sensitivity range of one to three avoided outage days per year',
    avoidedLow:1, avoidedHigh:3, lossPerDay:50000, annualProgram:100000, owner:'Service owner',
    checkpoint:'At the next maintenance review, compare incident history and the staged pilot with the current process.',
    choice:'pilot'},
  funding:{months:3, fundedHours:500,
    baseline:{setup:0,training:0,recurring:0,reserve:0,owner:'Operations lead'},
    pilot:{setup:8000,training:4000,recurring:0,reserve:0,owner:'Pilot lead'},
    rollout:{setup:20000,training:10000,recurring:2000,reserve:0,owner:'Program lead'},
    rolloutShare:100, finance:false, principal:12000, term:12, apr:6, monthlyBenefit:null},
  change:{accepted:false, people:'Service owners and on-call reviewers', process:'Staged maintenance window',
    owner:'Service owner', support:'Walk through the recovery checklist with on-call staff.',
    readiness:'No readiness observation entered', checkpoint:'After the first staged maintenance window',
    measure:'Successful recoveries during the pilot', hours:8, rate:100, funding:'additional'}
})

const choices = {
  example:['review-queue/v1','staged-patching/v1',...guideExamples.keys()],
  lens:['reliability/v1','finance/v1','evidence/v1','adoption/v1'],
  'human.basis':['paid','productive'], 'human.unit':['perHour','minutes'],
  'human.standing':['estimate','sample'], 'risk.incidentBasis':['coverage','scenario','records'],
  'risk.coverageStanding':['illustrative','observed'], 'risk.choice':['pilot','process','program'], 'change.funding':['additional','funded']
}
const percentages = new Set(['operating.reviewShare','operating.cacheShare','operating.retrievalShare',
  'human.utilization','human.secondShare','funding.rolloutShare'])
const integerPaths = new Set(['risk.covered','risk.eligible','funding.months','funding.term'])
const requiredPositive = new Set(['funding.months','funding.term'])
export function fieldError(path,value) {
  if (value === null) return ''
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER)
    return 'Enter a finite number of zero or more, or leave the amount open.'
  if (percentages.has(path) && value > 100) return 'Enter a percentage from 0 to 100.'
  if (integerPaths.has(path) && !Number.isInteger(value)) return 'Enter a whole number.'
  if (requiredPositive.has(path) && value < 1) return 'Enter at least one month.'
  return ''
}
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
function admit(template,raw,path='') {
  if (record(template)) {
    if (!record(raw)) throw new TypeError('Missing investment settings for '+(path || 'scenario'))
    const extra=Object.keys(raw).find(k=>!Object.hasOwn(template,k))
    if(extra!==undefined)throw new TypeError('Unsupported investment field '+(path?path+'.':'')+extra)
    const result = {}
    for (const key of Object.keys(template)) {
      if (!Object.hasOwn(raw,key)) throw new TypeError('Missing investment field '+key)
      result[key]=admit(template[key],raw[key],path ? path+'.'+key : key)
    }
    return result
  }
  if (path === 'version') {
    if (raw !== VERSION) throw new TypeError('Unsupported investment version')
  } else if (typeof template === 'number' || template === null) {
    const error=fieldError(path,raw)
    if (error) throw new InputIssue(error)
  } else if (typeof template === 'string') {
    if (typeof raw !== 'string' || raw.length > 1200 || (choices[path] && !choices[path].includes(raw))) throw new TypeError('Check '+path)
  } else if (typeof raw !== typeof template) throw new TypeError('Check '+path)
  return raw
}
export function decodeInvestment(raw) {
  const i=admit(initialInvestment(),raw),setup=setupFor(i)
  if (setup?.choice.all && i.operating.reviewShare!==100)
    throw new InputIssue('This policy requires a check for every '+setup.singular+'. Change the policy on the cube to adjust the share.')
  return i
}
const workLabels={rate:'Hourly rate in dollars',pace:'Checks per paid hour',monthly:'Checks per month'}
export function decodeWork(raw) {
  if (!record(raw)) throw new TypeError('Missing rack values')
  const work={}
  for (const key of ['rate','pace','monthly']) {
    const error=fieldError('work.'+key,raw[key])
    if (error) throw new InputIssue(workLabels[key]+' · '+error)
    work[key]=raw[key]
  }
  return work
}
// A known zero quantity or a known zero charge needs no missing price or hours.
export function product(...values) {
  if (values.includes(0)) return 0
  if (values.some(v=>v === null || !Number.isFinite(v))) return null
  const result=values.reduce((a,b)=>a*b,1)
  return Number.isFinite(result) ? result : null
}
export function quotient(a,b) {return a === null || b === null || b <= 0 ? null : a/b}
export const reviews = op => product(op.incoming,op.reviewShare,0.01)
export function effectivePace(human,work) {
  if (human.basis==='paid' && human.unit==='perHour') return work.pace
  const pace=human.unit==='minutes' ? quotient(60,human.entry) : human.entry
  return human.basis==='productive' ? product(pace,human.utilization,0.01) : pace
}
// The basic rack provides direct paid-hour throughput. Editing its monthly count
// retains the sample share, so the inferred incoming workload remains explicit.
export function acceptRack(prior,next) {
  const old=decodeWork(prior.work), work=decodeWork({...old,...next})
  const investment=decodeInvestment(prior.investment ?? initialInvestment())
  if (work.pace !== old.pace) Object.assign(investment.human,{basis:'paid',unit:'perHour',entry:null})
  if (work.monthly !== old.monthly) {
    const op=investment.operating
    if (!(op.reviewShare > 0) && work.monthly > 0) op.reviewShare=100
    if (work.monthly === 0 && op.reviewShare === null) op.reviewShare=100
    op.incoming=work.monthly === null ? null : (op.reviewShare ? work.monthly * 100/op.reviewShare : 0)
  }
  return {work,investment:decodeInvestment(investment)}
}
export function validatePair(work,investment) {
  const rack=decodeWork(work),i=decodeInvestment(investment)
  const equivalent=(a,b)=>a===b || (a!==null && b!==null && Math.abs(a-b)<=Number.EPSILON*8*Math.max(1,Math.abs(a),Math.abs(b)))
  if(!equivalent(rack.monthly,reviews(i.operating)))
    throw new InputIssue(setupFor(i)?'Monthly checks must match the incoming volume and the share checked.':'Replies checked per month differ from incoming requests times the share checked. Reopen matching workload assumptions.')
  if(!equivalent(rack.pace,effectivePace(i.human,rack)))
    throw new InputIssue('The paid-hour pace differs from the entered time basis. Reopen the matching Human work assumptions.')
}
export function normalizeEditing(work,investment) {
  const inputs=decodeInvestment(investment), rack=decodeWork(work)
  rack.monthly=reviews(inputs.operating)
  rack.pace=effectivePace(inputs.human,rack)
  return {work:decodeWork(rack),investment:inputs}
}
