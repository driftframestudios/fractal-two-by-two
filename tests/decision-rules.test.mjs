import test from 'node:test'
import assert from 'node:assert/strict'
import {createDecisionStore} from '../src/decision/store.ts'
import {acceptedRule,admitRule,evaluateRule,formatRule,mapRule} from '../src/decision/rules.ts'
import {frameAt,pathAt} from '../src/decision/reducer.ts'
import {projectFrame} from '../src/decision/catalog.ts'

const is=(dimension,value)=>({kind:'is',dimension,value})
const and=(...children)=>({kind:'and',children})
const or=(...children)=>({kind:'or',children})
const not=child=>({kind:'not',child})
const approval=is('approval','granted')
const audit=and(is('determinism','high'),is('verification','high'))

test('A decisive known input survives an unknown on either side, and a full reading still includes each alternative',()=>{
  const family=or(audit,approval)
  assert.deepEqual(evaluateRule(family,{determinism:'low',verification:'high'}),{truth:'unknown',missing:['approval']})
  assert.deepEqual(evaluateRule(and(approval,is('determinism','high')),{determinism:'low'}),{truth:'false',missing:[]})
  assert.deepEqual(evaluateRule(or(approval,is('determinism','high')),{determinism:'high'}),{truth:'true',missing:[]})
  assert.deepEqual(evaluateRule(not(approval),{}),{truth:'unknown',missing:['approval']})
  const facts={determinism:'high',verification:'high',get approval(){throw new Error('A decisive case should not request approval.')}}
  assert.equal(evaluateRule(family,facts).truth,'true')
  assert.match(formatRule(family),/Determinism = High AND Verification effort = High.* OR Approval status = Granted/)
})

test('The cube and editor follow Audit through a reversal, preserve an approval alternative, and reopen its exact grouping',()=>{
  const store=createDecisionStore()
  store.dispatch({type:'select',outcome:'audit'})
  store.dispatch({type:'reorder',axis:'rows'})
  const s=store.getSnapshot(), f=frameAt(s)
  assert.deepEqual(acceptedRule(s,f),audit)
  assert.equal(projectFrame(f).cells.find(c=>c.outcome.id==='audit').row,2)
  const complex=or(audit,not(is('approval','pending')))
  assert.ok(store.dispatch({type:'rule',rule:complex}).ok)
  assert.equal(frameAt(store.getSnapshot()).outcome,undefined)
  assert.match(mapRule(complex).explanation,/Approval status/)
  const saved=store.getSnapshot(), restored=createDecisionStore()
  assert.equal(store.dispatch({type:'rule',rule:and()}).error.code,'rule')
  assert.equal(store.getSnapshot(),saved)
  assert.ok(restored.openScenario(store.shareHash().value).ok)
  assert.deepEqual(acceptedRule(restored.getSnapshot(),frameAt(restored.getSnapshot())),complex)
  // The same editor can move the physical face to another authored pair and square.
  restored.dispatch({type:'rule',rule:and(is('volume','high'),not(is('verification','low')))})
  assert.equal(frameAt(restored.getSnapshot()).pair,'workload')
  assert.equal(frameAt(restored.getSnapshot()).outcome,'route')
  restored.dispatch({type:'select',outcome:'specialist'})
  assert.deepEqual(acceptedRule(restored.getSnapshot(),frameAt(restored.getSnapshot())),and(is('volume','low'),is('verification','high')))
})

test('Returning through the shared model edge restores the exact parent grouping after it was edited elsewhere',()=>{
  const store=createDecisionStore()
  const reviewed=and(not(is('verification','high')),is('determinism','low'))
  store.dispatch({type:'rule',rule:reviewed})
  store.dispatch({type:'visit',outcome:'review'})
  store.dispatch({type:'browse',area:'use'})
  store.dispatch({type:'rule',rule:or(reviewed,approval)})
  store.dispatch({type:'browse',area:'model'})
  assert.equal(pathAt(store.getSnapshot()).at(-1).edge,'task.review')
  const receiver=createDecisionStore();assert.ok(receiver.openScenario(store.exportScenario()).ok)
  receiver.dispatch({type:'return'})
  assert.deepEqual(acceptedRule(receiver.getSnapshot(),frameAt(receiver.getSnapshot())),reviewed)
  assert.equal(frameAt(receiver.getSnapshot()).outcome,'review')
  const huge=Array.from({length:69},()=>is('volume','low'))
  assert.equal(admitRule(or(...huge)).error.code,'rule')
  let deep=is('volume','low');for(let i=0;i<9;i++)deep=not(deep)
  assert.equal(admitRule(deep).error.code,'rule')
})
