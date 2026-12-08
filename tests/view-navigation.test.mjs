import assert from 'node:assert/strict'
import test from 'node:test'
import {readView,viewAddress} from '../src/production/view-url.ts'
import {createDecisionStore} from '../src/decision/store.ts'
import {bindHistory} from '../src/decision/history.ts'

test('A presentation link carries its square and projection without copying private parameters or losing Undo on a view-only Back',()=>{
  const browser=new EventTarget()
  browser.location=new URL('https://example.org/studio/?token=personal')
  const loc=(state,url)=>{browser.history.state=state;browser.location=new URL(url,browser.location)}
  browser.history={state:null,replaceState:(s,_,u)=>loc(s,u),pushState:(s,_,u)=>loc(s,u)}
  const store=createDecisionStore(),history=bindHistory(store,browser)
  store.commit([{type:'select',outcome:'audit'},{type:'work',work:{pace:16,rate:100,monthly:10000}}])
  const before=store.getSnapshot(),local=browser.history.state
  const reload=createDecisionStore(),reloadedHistory=bindHistory(reload,browser)
  const preview=reload.getSnapshot()
  browser.dispatchEvent(new Event('popstate'))
  assert.equal(reload.getSnapshot(),preview,'A demo exit after reload keeps the accepted decision behind the setup preview.')
  reloadedHistory.destroy()
  const copied=viewAddress(browser.location,{view:'showcase',projection:'square'},store.shareHash(false).value)
  assert.equal(copied.search,'?view=showcase&projection=square')
  assert.deepEqual(readView(copied).route,{view:'showcase',projection:'square'})
  const other=createDecisionStore();assert.ok(other.openScenario(copied.href).ok)
  assert.deepEqual([other.getSnapshot().selections.task,other.getSnapshot().work.pace],['audit',20])
  history.setShareAssumptions(true)
  const recipient=new EventTarget(), received=createDecisionStore()
  recipient.location=new URL(browser.location.href)
  recipient.history={state:null,replaceState(s,_,url){this.state=s;recipient.location=new URL(url)}}
  const incoming=bindHistory(received,recipient)
  assert.equal(received.getSnapshot().work.pace,16)
  const forwarded=createDecisionStore()
  assert.ok(forwarded.openScenario(recipient.location.href).ok)
  assert.equal(forwarded.getSnapshot().work.pace,20,'A recipient can forward the reading without sending the original rates.')
  assert.equal(forwarded.getSnapshot().selections.task,'audit')
  incoming.destroy()
  history.setShareAssumptions(false)
  let shareChoice
  history.onShareChoice(value=>{shareChoice=value})
  const remembered={...local,adjustableDecisionV1:{...local.adjustableDecisionV1,includeAssumptions:true}}
  loc(remembered,copied);browser.dispatchEvent(new Event('popstate'))
  assert.equal(shareChoice,true)
  loc(local,copied);browser.dispatchEvent(new Event('popstate'))
  assert.equal(shareChoice,false)
  assert.equal(store.getSnapshot(),before)
  assert.equal(store.undo().value.work.pace,20)
  assert.ok(readView(new URL('https://example.org/?view=cost&pane=https://other.org')).notice)
  assert.equal(readView(new URL('https://example.org/?view=cost&pane=https://other.org')).route.view,'workspace')
  const choice=readView(new URL('https://example.org/?view=choice&activity=harness&level=implementation&facet=alternative&stage=showcase'))
  assert.equal(choice.route.facet,'alternative')
  assert.ok(readView(new URL('https://example.org/?view=choice&facet=check')).notice)
  const demo=new URL('https://example.org/?view=engineering&topic=recall&example=receipts&setup=alternative&demo=alternative')
  assert.equal(viewAddress(demo,readView(demo).route,'').href,demo.href)
  demo.searchParams.set('demo','primary')
  assert.ok(readView(demo).notice,'A payment preview cannot silently demonstrate the dispatch policy.')
  history.destroy()
})
