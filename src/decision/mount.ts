import {setups} from '../../study/engineering/setups.mjs'
import {topicNames} from '../../study/field-location.mjs'
import {setupTurns} from './setup.ts'
import {downloadText} from './file.ts'
import {architectureFor} from './architecture.ts'
import {catalog, cellFor, projectFrame} from './catalog.ts'
import {MAX_FILE} from './bounds.ts'
import {bindHistory} from './history.ts'
import type {StoreOptions} from './exchange.ts'
import {jsonEqual} from './exchange.ts'
import {frameAt, pathAt} from './reducer.ts'
import {sceneSnapshot, type DecisionScene} from './scene.ts'
import {createDecisionStore, type DecisionStore} from './store.ts'
import type {Recovery, Scenario} from './types.ts'
import './decision.css'

export type {DecisionScene, SceneCommand, SceneSnapshot} from './scene.ts'
export type {DecisionStore} from './store.ts'
export type {StoreOptions} from './exchange.ts'

export function bindDecisionScene(scene: DecisionScene, store: DecisionStore) {
  const fromScene=scene.subscribe(cmd=>{
    const result=store.dispatch(cmd,'scene')
    if (!result.ok) scene.restore(sceneSnapshot(store.getSnapshot()))
  })
  let projected=sceneSnapshot(store.getSnapshot())
  scene.restore(projected)
  const toScene=store.subscribe((state,event)=>{
    const next=sceneSnapshot(state)
    if (event.origin==='scene') scene.align?.(next)
    else if (!jsonEqual(next,projected)) scene.restore(next)
    projected=next
  })
  return ()=>{fromScene();toScene()}
}
const staticUI = `
  <h2>Decision and sharing</h2>
  <p data-setup hidden></p>
  <p data-accepted aria-live="polite"></p>
  <label>Reading for <select data-role><option value="business">Business</option><option value="engineering">Engineering</option></select></label>
  <p data-reading></p>
  <details data-architecture hidden><summary>Read the architecture</summary><div></div></details>
  <details data-share><summary>Share or reopen a decision</summary>
    <p>Share this view from the browser address bar. Copy a decision link to open the selected square on the cube.</p>
    <ol data-trail aria-label="Decision route"></ol>
    <label><input type="checkbox" data-assumptions> Include accepted work and investment assumptions</label>
    <p data-setup-share hidden>Sharing the choices alone opens the scenario with its example figures. Include assumptions to share the figures you accepted.</p>
    <p>This setting applies to both links. Unfinished edits stay in this tab.</p>
    <div class="decision-actions"><button type="button" data-copy>Copy decision link</button><button type="button" data-save>Save scenario file</button></div>
    <label data-link-label hidden>Decision link <input type="text" readonly data-link></label>
    <label>Open a decision link <input type="text" inputmode="url" data-open-link></label>
    <button type="button" data-open>Open link</button>
    <label>Open a scenario file <input type="file" accept=".json,application/json" data-file></label>
    <p role="status" data-share-status></p>
  </details>
  <details data-rule-panel><summary>View rule</summary><div data-rule-slot></div></details>
  <aside data-problem role="alert" hidden>
    <p></p><div class="decision-actions"><button type="button" data-keep>Keep current decision</button>
    <button type="button" data-recover hidden>Open recoverable decision</button><button type="button" data-again>Start again</button></div>
  </aside>`
export function mountDecisionTools(container: HTMLElement, scene: DecisionScene, onReady?: (store: DecisionStore)=>void, options: StoreOptions = {}) {
  const doc=container.ownerDocument, win=doc.defaultView!, host=doc.createElement('section')
  host.className='decision-tools'; host.setAttribute('aria-label','Decision and sharing')
  host.innerHTML=staticUI; container.append(host)
  const get=<T extends HTMLElement=HTMLElement>(q:string)=>host.querySelector<T>(q)!
  const store=createDecisionStore(options), browser=bindHistory(store,win), detach=bindDecisionScene(scene,store)
  const role=get<HTMLSelectElement>('[data-role]'), share=get<HTMLInputElement>('[data-assumptions]'), file=get<HTMLInputElement>('[data-file]')
  const link=get<HTMLInputElement>('[data-link]'), shareStatus=get('[data-share-status]')
  function clearLink() {
    link.value=''
    get('[data-link-label]').hidden=true
    shareStatus.textContent=''
  }
  function render(state:Scenario) {
    clearLink()
    const frame=frameAt(state),pair=catalog.pairs.get(frame.pair)!, choice=cellFor(pair,frame.outcome)
    role.value=state.role;share.checked=browser.sharesAssumptions()
    const ref=state.setup,context=get('[data-setup]')
    context.hidden=get('[data-setup-share]').hidden=!ref
    if(ref) {
      const c=setups[ref.example]
      context.textContent=[c.name,c.variants[ref.variant].name,topicNames[ref.topic],state.exampleFigures?'Example figures':''].filter(Boolean).join(' · ')
    }
    const condition=choice && [choice.x,choice.y].map(e=>{
      const axis=catalog.axes.get(e.dimension)!
      return axis.label+' · '+axis.endpoints.find(([v])=>v===e.value)![1]
    }).join(' / ')
    get('[data-accepted]').textContent=catalog.areas.get(frame.area)!.label+' · '+(choice ? choice.outcome.title+' · '+condition : 'Choose a square.')
    const architecture=architectureFor(frame.pair,frame.outcome)
    const view=projectFrame(frame)
    const planned=ref && setupTurns(ref).find(t=>t.pair===frame.pair && t.outcome===frame.outcome)
    get('[data-reading]').textContent=state.role==='business' ? (planned?.why ?? choice?.outcome.reading ?? pair.prompt) :
      (choice ? (architecture?.mechanism || choice.outcome.reading)+' Check the conditions under '+view.columns.label+' and '+view.rows.label+'.' : pair.prompt)
    const element=get('[data-architecture]')
    element.hidden=!architecture
    if (architecture) {
      const dl=doc.createElement('dl')
      for (const [name,value] of [['Architecture',architecture.title],['Use when',architecture.condition],['Implementation',architecture.mechanism],
        ['Alternative',architecture.alternative],['Owner',architecture.owner],['Material risk',architecture.risk],['Review checkpoint',architecture.checkpoint],['Evidence',architecture.evidence]]) {
        const dt=doc.createElement('dt'),dd=doc.createElement('dd'); dt.textContent=name!;dd.textContent=value!;dl.append(dt,dd)
      }
      element.querySelector('div')!.replaceChildren(dl)
    }
    const trail=pathAt(state).map(step=>{
      const p=catalog.pairs.get(step.from.pair)!
      return catalog.areas.get(step.from.area)!.label+' · '+cellFor(p,step.from.outcome)!.outcome.title
    })
    trail.push(catalog.areas.get(frame.area)!.label+(choice ? ' · '+choice.outcome.title : ''))
    get('[data-trail]').replaceChildren(...trail.map(v=>{const li=doc.createElement('li');li.textContent=v;return li}))
  }
  function showProblem(p?:Recovery, recover=false) {
    get('[data-problem]').hidden=!p; get('[data-recover]').hidden=!recover
    if (p) get('[data-problem] p').textContent=p.message+' '+p.next
  }
  const changes=store.subscribe(s=>render(s)), notices=store.subscribeProblems(showProblem)
  role.addEventListener('change',()=>store.dispatch({type:'role',role:role.value==='engineering'?'engineering':'business'}))
  browser.onShareChoice(value=>{share.checked=value;clearLink()})
  share.addEventListener('change',()=>browser.setShareAssumptions(share.checked))
  get('[data-copy]').addEventListener('click',async()=>{
    const r=store.shareHash(share.checked)
    if (!r.ok) {store.report(r.error); return}
    const address=new URL(win.location.pathname,win.location.origin); address.hash=r.value
    link.value=address.href;get('[data-link-label]').hidden=false
    try {
      await win.navigator.clipboard.writeText(address.href)
      if (link.value===address.href) shareStatus.textContent='Decision link copied.'
    } catch {
      if (link.value!==address.href) return
      link.focus();link.select();shareStatus.textContent='The link is selected. Copy it to share this decision.'
    }
  })
  get('[data-save]').addEventListener('click',()=>downloadText(store.exportScenario({includeAssumptions:share.checked}),'adjustable-decision.json',doc))
  get('[data-open]').addEventListener('click',()=>{
    const text=get<HTMLInputElement>('[data-open-link]').value
    const view=new CustomEvent('open-decision-view',{bubbles:true,cancelable:true,detail:{text}})
    if(!host.dispatchEvent(view))return
    if(store.openScenario(text).ok)shareStatus.textContent='Decision opened.'
  })
  file.addEventListener('change',async()=>{
    const chosen=file.files?.[0];file.value=''
    if (!chosen) return
    if (chosen.size>MAX_FILE) {store.report({code:'limit',area:store.getSnapshot().area,field:'file',message:'This file is too large to open.',next:'Use a smaller scenario export.'});return}
    try {if (store.openScenario(await chosen.text()).ok) shareStatus.textContent='Scenario file opened.'}
    catch {store.report({code:'format',area:store.getSnapshot().area,field:'file',message:'The scenario file could not be read.',next:'Select the file again.'})}
  })
  get('[data-keep]').addEventListener('click',()=>browser.keep())
  get('[data-recover]').addEventListener('click',()=>store.recover())
  get('[data-again]').addEventListener('click',()=>store.startAgain())
  const rulePanel=get<HTMLDetailsElement>('[data-rule-panel]'), ruleSlot=get('[data-rule-slot]')
  let ruleCleanup:(()=>void)|undefined, loading=false, disposed=false
  const loadRule=async()=>{
    if(!rulePanel.open || ruleCleanup || loading)return
    loading=true;ruleSlot.textContent='Opening rule editor…'
    try {
      const {mountRuleEditor}=await import('./rule-editor.ts')
      if(!disposed)ruleCleanup=mountRuleEditor(ruleSlot,store)
    } catch {
      if(!disposed)ruleSlot.textContent='The editor could not open. Close View rule and reopen it to try again. Your decision is still available.'
    } finally {loading=false}
  }
  rulePanel.addEventListener('toggle',loadRule)
  render(store.getSnapshot());showProblem(store.getProblem(),store.canRecover());onReady?.(store)
  return ()=>{disposed=true;ruleCleanup?.();changes();notices();detach();browser.destroy();host.remove()}
}
