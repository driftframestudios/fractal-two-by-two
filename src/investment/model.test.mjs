import test from 'node:test'
import assert from 'node:assert/strict'
import {initialInvestment,initialWork,acceptRack,normalizeEditing} from './contract.mjs'
import {operatingReceipt,bridge,netReading,money,changeReading} from './model.mjs'

test('A productive sample accounts for paid time once, and cache hits leave the review queue intact',()=>{
  const i=initialInvestment(),w=initialWork()
  const base=operatingReceipt(w,i)
  assert.equal(base.human.hours,500)
  Object.assign(i.human,{basis:'productive',unit:'minutes',entry:3,utilization:80})
  const {work}=normalizeEditing(w,i), productive=operatingReceipt(work,i)
  assert.equal(work.pace,16)
  assert.deepEqual([productive.human.hours,money(productive.human.costPerReview),money(productive.human.cost)],[625,'$6','$62,500'])
  assert.equal(changeReading(base.human.hours,productive.human.hours),'125 more paid hours a month')
  const direct=acceptRack({work,investment:i},{...work,pace:20})
  const same=acceptRack(direct,{...work,pace:16})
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
