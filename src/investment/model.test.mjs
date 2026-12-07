import test from 'node:test'
import assert from 'node:assert/strict'
import {createDecisionStore} from '../decision/store.ts'
import {initialInvestment,initialWork,acceptRack,normalizeEditing,validatePair,decodeInvestment} from './contract.mjs'
import {operatingReceipt,bridge,netReading,money,changeReading} from './model.mjs'

test('A productive sample accounts for paid time once, and cache hits leave the review queue intact',()=>{
  const i=initialInvestment(),w=initialWork()
  const base=operatingReceipt(w,i)
  assert.equal(base.human.hours,500)
  Object.assign(i.human,{basis:'productive',unit:'minutes',entry:3,utilization:80})
  const {work}=normalizeEditing(w,i), productive=operatingReceipt(work,i)
  assert.equal(work.pace,16)
  assert.doesNotThrow(()=>validatePair(work,i))
  assert.throws(()=>validatePair({...work,monthly:8000},i),/Replies checked per month/)
  assert.throws(()=>validatePair({...work,pace:20},i),/paid-hour pace/)
  assert.deepEqual([productive.human.hours,money(productive.human.costPerReview),money(productive.human.cost)],[625,'$6','$62,500'])
  assert.equal(changeReading(base.human.hours,productive.human.hours),'125 more paid hours a month')
  const direct=acceptRack({work,investment:i},{...work,pace:20})
  const same=acceptRack(direct,{...work,pace:16})
  const unknownUtil={...i,human:{...i.human,utilization:null}}
  const open=operatingReceipt(work,unknownUtil)
  assert.equal(open.human.hours,null)
  assert.ok(open.missingInputs.some(item=>item.path==='human.utilization'))
  const stillPaid=operatingReceipt(same.work,{...same.investment,human:{...same.investment.human,utilization:null}})
  assert.equal(stillPaid.human.hours,625)
  i.operating.cacheShare=100
  const cached=operatingReceipt(work,i),paid=operatingReceipt(same.work,same.investment)
  assert.equal(paid.human.hours,cached.human.hours)
  assert.equal(cached.model,0)
  assert.equal(cached.human.cost,62500)
  assert.ok(cached.total<productive.total)
  i.operating.cacheShare=20; i.operating.inputPrice=null
  const partial=operatingReceipt(work,i)
  assert.equal(partial.total,null)
  assert.equal(money(partial.known),'$63,220')
  assert.equal(partial.missingInputs[0].path,'operating.inputPrice')
})
test('Open capacity, a zero rate and zero demand have different consequences',()=>{
  const i=initialInvestment()
  let r=operatingReceipt({rate:null,pace:20,monthly:10000},i)
  assert.equal(r.human.hours,500); assert.equal(r.human.cost,null)
  r=operatingReceipt({rate:0,pace:0,monthly:10000},i)
  assert.match(r.human.status,/needs capacity/); assert.equal(r.human.cost,0); assert.equal(r.human.hours,null)
  i.operating.reviewShare=0
  r=operatingReceipt({rate:null,pace:null,monthly:0},i)
  assert.equal(r.human.hours,0); assert.equal(r.human.cost,0)
})
test('Coverage leaves avoided days open until an independent exposure assumption is supplied',()=>{
  const i=initialInvestment(), observed=bridge(i.risk)
  assert.equal(observed.coverage,82); assert.equal(observed.breakEvenDays,2); assert.equal(observed.lowNet,null)
  i.risk.incidentBasis='scenario'
  const scenario=bridge(i.risk)
  assert.equal(netReading(scenario.lowNet),'$50,000 net annual cost')
  assert.equal(netReading(scenario.highNet),'$50,000 net annual benefit')
})

import {createInvestmentStore} from './store.mjs'
import {previewFace} from './preview-face.mjs'
import {fundingComparison,financing} from './funding.mjs'
test('A stale proposal is compared against the changed workload before Apply and one Undo restores that workload',()=>{
  const s=createInvestmentStore()
  s.stage('review-pace/v1')
  assert.equal(s.getSnapshot().preview.receipt.human.hours,625)
  assert.equal(s.getSnapshot().receipt.human.hours,500)
  s.cancel()
  assert.equal(s.getSnapshot().rack.pace,20)
  s.stage('review-pace/v1')
  s.acceptRack({monthly:20000})
  assert.equal(s.apply(),false); assert.equal(s.getSnapshot().preview.stale,true)
  s.rebase();assert.equal(s.getSnapshot().preview.receipt.human.hours,1250)
  s.apply();assert.equal(s.getSnapshot().rack.pace,16)
  s.undo();assert.deepEqual(s.getSnapshot().rack,{monthly:20000,rate:100,pace:20})
  s.stage('stage-pilot/v1')
  const face=previewFace(s.getSnapshot().context,s.getSnapshot().preview)
  assert.equal(face.title,'Plan a rollout');assert.match(face.conditions,/Change coupling · Linked/)
  assert.equal(s.getSnapshot().investment.change.accepted,false)
})
test('The pilot buys only uncovered capacity, keeps unpriced training open and finances the purchase once',()=>{
  const i=initialInvestment(),w={...initialWork(),pace:16}
  const pilot=()=>fundingComparison(w,i).pilot
  assert.deepEqual([pilot().gap,pilot().extra,pilot().total],[125,12500,49500])
  i.change.accepted=true; assert.equal(pilot().total,50300)
  i.change.funding='funded';assert.equal(pilot().total,49500)
  i.funding.finance=true;i.funding.apr=0
  assert.deepEqual([financing(i.funding,pilot().total).payment,financing(i.funding,pilot().total).withInterest],[1000,49500])
  i.funding.apr=6
  const interest=financing(i.funding,pilot().total)
  assert.ok(interest.withInterest>49500 && interest.withInterest<50500)
  i.funding.pilot.training=null
  assert.equal(pilot().total,null);assert.equal(pilot().known,45500);assert.ok(pilot().missing.includes('Training'))
  i.human.secondShare=10;i.human.secondRate=null
  assert.equal(pilot().known,45500)
  assert.equal(pilot().extra,null)
})

import {engineeringPlan} from '../../study/field-guide.mjs'
import {captureReport,sectionRows,reportHtml} from './report.mjs'
import {setups} from '../../study/engineering/setups.mjs'
test('Payment approval prices every receipt while a frozen dispatch pilot keeps its staffing, turns and reading',()=>{
  const decision=createDecisionStore({investment:{initial:initialInvestment,decode:decodeInvestment,acceptRack,validatePair}})
  const s=createInvestmentStore({decisionStore:decision})
  const use=variant=>decision.dispatch({type:'apply-setup',setup:{version:1,example:'receipts',variant,topic:'recall'},inputs:setups.receipts.a})
  assert.equal(use(0).ok,true)
  const dispatch=s.getSnapshot()
  assert.equal(dispatch.receipt.total,4080)
  assert.equal(dispatch.receipt.human.fundedCapacity,1440)
  assert.deepEqual([dispatch.funding.pilot.gap,dispatch.funding.pilot.monthlyFundedValue,dispatch.funding.pilot.total],[12,2880,6600])
  s.save(captureReport(dispatch))
  assert.equal(use(1).ok,true)
  const payment=s.getSnapshot()
  assert.deepEqual([payment.receipt.human.demand,payment.funding.pilot.hours,payment.funding.pilot.total],[12000,400,67800])
  assert.equal(payment.funding.baseline.total,6600)
  const html=reportHtml(payment.frozen,'briefing')
  assert.match(html,/Route exceptions/)
  assert.match(html,/learn\.html#field-receipts-recall/)
  assert.match(html,/\$6,600/)
  assert.equal(payment.frozen.engineeringPlan,null)
  const invalid=structuredClone(payment.investment)
  invalid.operating.reviewShare=15
  assert.throws(()=>decodeInvestment(invalid),/every receipt/)
  s.edit('funding.pilot.recurring',null)
  assert.equal(s.getSnapshot().preview.receipt.total,null)
  assert.equal(s.getSnapshot().preview.funding.pilot.total,null)
  assert.equal(s.getSnapshot().funding.pilot.total,67800)
})

test('A saved briefing keeps the decision, its conditions and the original paid-hour comparison through later edits',()=>{
  const codec={investment:{initial:initialInvestment,decode:decodeInvestment,acceptRack,validatePair}}
  const shared=createDecisionStore(codec),s=createInvestmentStore({decisionStore:shared})
  shared.dispatch({type:'select',outcome:'review'})
  s.setContext({path:['AI use cases'],outcome:'Review together',conditions:'Low verification effort · Low determinism',
    axes:[{label:'Verification effort',endpoints:['High','Low']},{label:'Determinism',endpoints:['High','Low']}],
    matrixRows:[{row:'Low',column:'Low',outcome:'Review together'}]})
  s.stage('review-pace/v1');s.apply()
  const accepted=shared.getSnapshot()
  s.setLens('finance/v1')
  assert.equal(shared.getSnapshot(),accepted)
  assert.equal(s.acceptLens(),true)
  assert.equal(shared.getSnapshot().revision,accepted.revision+1)
  const reopened=createDecisionStore(codec)
  assert.equal(reopened.openScenario(shared.exportScenario({includeAssumptions:true,includeMemory:true})).ok,true)
  const resumed=createInvestmentStore({decisionStore:reopened}).getSnapshot()
  assert.equal(resumed.investment.lens,'finance/v1')
  assert.deepEqual(reopened.getSnapshot().selections,accepted.selections)
  assert.deepEqual([resumed.receipt.human.hours,resumed.receipt.human.cost],[625,62500])
  const beforePlan=shared.getSnapshot()
  s.setContext({engineeringPlan:engineeringPlan('receipts','recall')})
  assert.equal(shared.getSnapshot(),beforePlan)
  assert.equal(s.getSnapshot().preview,null)
  const report=captureReport(s.getSnapshot(),'2026-12-07T00:00:00Z')
  s.save(report);s.acceptRack({pace:null})
  const saved=s.getSnapshot().frozen
  assert.equal(saved.headline,'125 more paid hours a month')
  for(const format of ['briefing','evidence','report'])
    assert.ok(sectionRows(saved,format,'work').some(row=>row.value==='$62,500 per month' && row.conditions.includes('determinism')))
  assert.equal(saved.interpretation.activeLens,'finance/v1'); assert.equal(saved.matrix[0].conditions,'Low · Low')
  s.setContext({engineeringPlan:engineeringPlan('custody','benchmark')})
  assert.equal(saved.engineeringPlan.title,'Freight operations · Recall at top N')
  assert.ok(Object.isFrozen(saved.assumptions.investment))
  for(const format of ['briefing','evidence','report']){
    assert.ok(sectionRows(saved,format,'evidence').some(x=>x.value.includes('Hit@N') && x.standing==='Proposed engineering plan'))
    assert.match(reportHtml(saved,format),/pdf-evidence-sampling/)
    assert.match(reportHtml(saved,format),/Freight operations · Recall at top N/)
  }
  assert.match(reportHtml(saved),/625 paid hours/);assert.match(reportHtml(saved),/scope="col"/)
  assert.equal(captureReport(s.getSnapshot()).headline,'Comparison open')
})
