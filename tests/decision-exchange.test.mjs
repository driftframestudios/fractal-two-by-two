import assert from 'node:assert/strict'
import test from 'node:test'
import {createDecisionStore} from '../src/decision/store.ts'
import {readScenario} from '../src/decision/exchange.ts'
import {frameAt} from '../src/decision/reducer.ts'

test('A colleague reopens the child, retraces the actual originating row, and sees only the assumptions the sender included',()=>{
  const author=createDecisionStore(), colleague=createDecisionStore()
  author.commit([{type:'browse',area:'model'},{type:'reorder',axis:'cols'},{type:'visit',outcome:'group'},
    {type:'select',outcome:'join'},{type:'reorder',axis:'rows'},{type:'work',work:{monthly:10000,rate:100,pace:16}}])
  assert.equal(colleague.openScenario(author.shareHash().value).ok,true)
  assert.deepEqual(frameAt(colleague.getSnapshot()),{area:'delivery',pair:'delivery',layout:{rows:true},outcome:'join'})
  assert.equal(colleague.getSnapshot().work.pace,20)
  assert.ok(colleague.openScenario(author.shareHash(true).value).ok)
  assert.equal(colleague.getSnapshot().work.pace,16)
  colleague.dispatch({type:'browse',area:'access'})
  // Browsing context in the local history entry also survives a reload when looking elsewhere.
  const refreshed=createDecisionStore()
  refreshed.openScenario(colleague.exportScenario({includeMemory:true}))
  refreshed.dispatch({type:'browse',area:'delivery'})
  refreshed.dispatch({type:'return'})
  assert.deepEqual(frameAt(refreshed.getSnapshot()),{area:'model',pair:'model',layout:{cols:true},outcome:'group'})
})

test('Broken routes and deeply nested input leave the accepted decision intact; an older choice needs explicit review',()=>{
  const store=createDecisionStore()
  store.dispatch({type:'visit',outcome:'review'})
  const saved=store.getSnapshot(), raw=JSON.parse(store.exportScenario())
  raw.trail[0].edge='model.group'
  assert.equal(store.openScenario(JSON.stringify(raw)).error.code,'path')
  assert.equal(store.getSnapshot(),saved)
  assert.equal(readScenario('['.repeat(70)+'0'+']'.repeat(70)).error.code,'limit')
  const old=JSON.parse(store.exportScenario())
  old.catalog=0;old.face.choice='retired-choice';old.face.at=[['volume','low'],['latency','now']]
  const r=store.openScenario(JSON.stringify(old))
  assert.equal(r.error.code,'version')
  assert.match(r.error.message,/retired-choice/)
  assert.equal(store.getSnapshot(),saved)
  assert.ok(store.recover().ok)
  assert.equal(frameAt(store.getSnapshot()).outcome,undefined)
  assert.equal(store.dispatch({type:'return'}).value.selections.task,'review')
})

test('A proposal changes the face and finances in one revision or leaves the earlier values untouched',()=>{
  const store=createDecisionStore({investment:{initial:()=>({units:4}),decode:v=>{if(!Number.isSafeInteger(v?.units))throw new Error('Choose whole units.');return {units:v.units}}}})
  const old=store.getSnapshot(), work={rate:100,pace:16,monthly:10000}
  assert.equal(store.commit([{type:'browse',area:'delivery'},{type:'financials',work,investment:{units:'no'}}]).error.code,'investment')
  assert.equal(store.getSnapshot(),old)
  const r=store.commit([{type:'browse',area:'delivery'},{type:'select',outcome:'plan'},{type:'financials',work,investment:{units:5}}])
  assert.deepEqual([r.value.revision,r.value.work.pace,r.value.investment.units,r.value.selections.delivery],[1,16,5,'plan'])
  assert.equal(store.undo().value,old)
})

test('A whole example clears the earlier rule and audience in one accepted revision; Undo returns every part',()=>{
  const store=createDecisionStore()
  store.commit([{type:'role',role:'engineering'},{type:'rule',rule:{kind:'is',dimension:'approval',value:'granted'}}])
  const saved=store.getSnapshot()
  assert.equal(store.commit([{type:'reset-example'},{type:'select',outcome:'not-a-choice'}]).error.code,'outcome')
  assert.equal(store.getSnapshot(),saved)
  const r=store.commit([{type:'reset-example'},{type:'browse',area:'delivery'},{type:'select',outcome:'plan'}])
  assert.deepEqual([r.value.revision,r.value.area,r.value.role,r.value.rules],[saved.revision+1,'delivery','business',undefined])
  assert.equal(store.undo().value,saved)
})

test('A rack-only link restores its workload; contradictory full work and investment inputs can never become an accepted revision',()=>{
  const options={investment:{
    initial:()=>({incoming:100000}), decode:v=>({incoming:v.incoming}),
    acceptRack:(_,work)=>({work,investment:{incoming:work.monthly*10}}),
    validatePair:(work,investment)=>{if(work.monthly*10!==investment.incoming)throw new Error('Check the incoming work and review share.')}
  }}
  const author=createDecisionStore(),receiver=createDecisionStore(options)
  author.dispatch({type:'work',work:{monthly:6000,rate:100,pace:16}})
  assert.ok(receiver.openScenario(author.exportScenario()).ok)
  const accepted=receiver.getSnapshot()
  assert.equal(accepted.investment.incoming,60000)
  const corrupt=JSON.parse(receiver.exportScenario())
  corrupt.assumptions.investment.incoming=81000
  assert.equal(receiver.openScenario(JSON.stringify(corrupt)).error.code,'investment')
  assert.equal(receiver.commit([{type:'financials',work:accepted.work,investment:{incoming:81000}}]).error.code,'investment')
  assert.equal(receiver.getSnapshot(),accepted)
})
