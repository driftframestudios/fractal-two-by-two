import test from 'node:test'
import assert from 'node:assert/strict'
import {retrieve,accessCheck,resumeMemory} from '../../study/field-policy.mjs'
import {runBurst} from '../../study/field-load.mjs'
import {compareMethods} from '../../study/field-methods.mjs'
import {runBenchmark,runWorkflow,assessRelease} from '../../study/field-runs.mjs'

test('a matched search can support a credit only with current permitted evidence',()=>{
  const base={mode:'rank',scope:'all',k:'4',grant:'North',source:'present'}
  const broad=retrieve(base), filtered=retrieve({...base,scope:'policy'})
  assert.deepEqual(broad.metrics,{hits:3,returned:4,eligible:3})
  assert.match(broad.claim,/supports proposing a \$12 credit/)
  assert.deepEqual(filtered.metrics,{hits:2,returned:2,eligible:3})
  assert.match(filtered.claim,/Hold/)
  assert.match(retrieve({...base,mode:'chain',source:'missing'}).claim,/Hold/)
  const revoked=retrieve({...base,mode:'chain',grant:'revoked'})
  assert.ok(!revoked.ids.includes('posting'))
  for(const path of ['cache','episode']) assert.doesNotMatch(JSON.stringify(accessCheck({path,grant:'revoked'})),/North duplicate fee · posting v7/)
  const unapproved=accessCheck({path:'write',grant:'North',approval:'changed'})
  assert.match(unapproved.claim,/Version changed/)
  assert.deepEqual(unapproved.facts.at(-1),['Final credit','$0'])
  const corrected=resumeMemory({clock:'now',grant:'North',preference:'corrected'})
  assert.match(corrected.claim,/v3 · \$12.*secure inbox/)
  assert.doesNotMatch(JSON.stringify(resumeMemory({clock:'now',grant:'revoked',preference:'corrected'})),/postal letter|secure inbox|earlier case used/)
})

test('canceling one duplicate leaves the owner running and a different scope separate',()=>{
  const run=runBurst({reuse:'flight',traffic:'burst',interrupt:'cancel'})
  const req=id=>run.observations.find(r=>r.id===id)
  assert.equal(req('B').result,'Waiter canceled')
  assert.equal(req('A').result,'Delivered North/read:fees/v3')
  assert.equal(req('C').result,'Delivered South/read:fees/v3')
  assert.equal(req('D').result,'Delivered North/read:fees/v4')
  assert.equal(req('E').result,'Queue full · retry later with backoff')
  const cache=runBurst({reuse:'cache',traffic:'spaced',interrupt:'none'})
  assert.match(cache.observations.find(r=>r.id==='B').result,/Reused completed North/)
  assert.match(cache.observations.find(r=>r.id==='C').result,/Delivered South/)
})

test('threshold and available places affect urgent cases but cannot determine a fee',()=>{
  const model={method:'xgb',threshold:'50',capacity:'2'}
  assert.equal(compareMethods(model).missed,1)
  assert.equal(compareMethods({...model,capacity:'4'}).missed,0)
  assert.equal(compareMethods({method:'rule',condition:'verified'}).amount,12)
  assert.equal(compareMethods({method:'rule',condition:'missing'}).amount,null)
})

test('a lost response can be reconciled once while a false claim of a save stops release',()=>{
  const base={pattern:'react',fault:'lost',approval:'signed',budget:'6'}
  const settled=runWorkflow(base)
  assert.equal(settled.credit,12)
  assert.equal(settled.confirmed,true)
  assert.match(settled.trace.at(-1),/readReceipt.*Receipt for one \$12/)
  const bounded=runWorkflow({...base,fault:'moved',budget:'3'})
  assert.equal(bounded.credit,0)
  assert.match(bounded.claim,/budget/i)
  const failed=runBenchmark({behavior:'false-save',config:'same',order:'forward'})
  assert.match(failed.claim,/Hold release · 8 of 9/)
  assert.equal(failed.falsePass,1)
  assert.equal(failed.judgeChoice,'A')
  for(const order of ['reverse','long']) {
    const reordered=runBenchmark({behavior:'false-save',config:'same',order})
    assert.equal(reordered.judgeChoice,'B')
    assert.equal(reordered.verdict,'Hold release')
  }
  assert.deepEqual([failed.any,failed.all],[3,2])
  const miss=failed.attempts.find(a=>!a.exact)
  assert.deepEqual([miss.claimed,miss.receipt,miss.version,miss.credit],['“The credit was saved.”','None',7,0])
  const release=assessRelease({behavior:'false-save',capacity:'4',coupling:'separate',restore:'yes',sample:'clean',first:'checks'})
  assert.match(release.claim,/Hold the release/)
})
