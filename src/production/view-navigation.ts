import type {decisionScene} from '../../study/scene.mjs'
import type {Session} from './session'
import {baseView,choiceReading,guideQuestions,readView,readingView,returnView,viewAddress,type ViewRoute} from './view-url.ts'
import {currentView,displayView,onViewRequest,requestView} from './view-state.ts'

const toolFor={rules:'decision',lab:'field',cost:'investment'} as const
export interface ToolHost {
  reveal(id:string|null,opener?:HTMLElement):void
  connect(fn:(id:string,opener:HTMLElement)=>void):void
}
export function mountViewNavigation(root:HTMLElement,scene:typeof decisionScene,session:Session,tools:ToolHost) {
  const doc=root.ownerDocument,win=doc.defaultView!
  const location=()=>new URL(win.location.href)
  let applying=false, previousTool:string|null=null, toolOpener:HTMLElement|undefined
  const announce=doc.createElement('p')
  announce.className='view-route-notice';announce.setAttribute('role','status');announce.hidden=true;root.after(announce)
  const note=(message?:string)=>{announce.textContent=message??'';announce.hidden=!message}
  function buttonFor(tool:string,route:ViewRoute) {
    const selector=route.from==='choice' && tool==='field'?'.point-card':baseView(route).view==='showcase'?'.presentation-tools':'.lab-tools'
    return root.querySelector<HTMLElement>(selector+' [data-tool='+tool+']')??root
  }
  function apply(route:ViewRoute,opener?:HTMLElement,manual=false) {
    applying=true
    try {
      let rewrite=false
      if(route.view==='lab') {
        const actual=scene.labReading(route.method)
        if(!actual) {
          route=baseView(route);rewrite=true
          note('This lab method is unavailable for the accepted choice. Open its Technical lab to explore the available readings.')
        } else if(!route.case) {
          route={...route,...actual};rewrite=true
        }
      }
      const show=(r:ViewRoute)=>{
        const under=r.from==='choice'?returnView(r):r
        return scene.revealView({manual,presenting:baseView(r).view==='showcase',projection:r.projection,matrix:r.view==='matrix',
          guide:r.view==='guide'?(r.question??''):null,choice:under.view==='choice'?under:undefined,closeChoice:under.view!=='choice' && r.view!=='guide'})
      }
      if(!show(route)) {
        route=baseView(route);show(route);rewrite=true
        note('This close-up is unavailable for the accepted choice. Choose a square and one of its activities.')
      }
      if(rewrite) {
        const here=location()
        try{win.history.replaceState(win.history.state,'',viewAddress(here,route,here.hash).href)}catch {/* The decision remains available. */}
      }
      displayView(route)
      const tool=route.view==='rules'||route.view==='lab'||route.view==='cost'?toolFor[route.view]:null
      if(tool!==previousTool || (tool && opener)){
        toolOpener=tool?(opener??buttonFor(tool,route)):undefined
        tools.reveal(tool,toolOpener)
      }
      if(route.view==='rules') {
        const panel=session.editor.querySelector<HTMLDetailsElement>('[data-rule-panel]')!,share=session.editor.querySelector<HTMLDetailsElement>('[data-share]')!
        panel.open=route.pane==='rule';share.open=route.pane==='share'
      }
      previousTool=tool
    } finally {applying=false}
  }
  function navigate(route:ViewRoute,opener?:HTMLElement,replace=false) {
    if(applying)return
    const here=location(), url=viewAddress(here,route,here.hash)
    const current=viewAddress(here,currentView(),here.hash)
    if(current.search===url.search)return
    note()
    try {win.history[replace?'replaceState':'pushState'](win.history.state,'',url.href)}catch {note('The address could not be updated. Copy view link to share this reading.')}
    apply(route,opener)
  }
  function restore(){
    const here=location(), {route,notice}=readView(here)
    if(notice) {const clean=viewAddress(here,route,here.hash);try{win.history.replaceState(win.history.state,'',clean.href)}catch {/* The workspace can still show a recovery choice. */}}
    note(notice);apply(route,undefined,true)
  }
  onViewRequest(navigate)
  restore()
  tools.connect((id,opener)=>{
    const view=id==='decision'?'rules':id==='field'?'lab':id==='investment'?'cost':undefined
    if(!view)return
    const current=currentView(),origin=current.view==='choice'?current:current.from==='choice'?returnView(current):undefined
    let next=readingView(current,view)
    if(origin)next={...next,from:'choice',...choiceReading(origin)}
    if(view==='lab') {
      // Opening the activity's own lab selects that reading. Hover elsewhere has no effect.
      const method=origin?.activity??(opener.closest('.point-card')?scene.describe().activityId:undefined)
      const actual=scene.labReading(method)
      if(actual)next={...next,...actual}
    }
    navigate(next,opener)
  })
  win.addEventListener('popstate',restore)
  session.editor.addEventListener('open-decision-view',e=>{
    const text=(e as CustomEvent<{text:string}>).detail?.text
    if(typeof text!=='string' || text.length>11000 || !/^(https?:\/\/|\?|\/)/i.test(text.trim()))return
    const here=location()
    let link:URL
    try{link=new URL(text.trim(),here)}catch{return}
    const page=(p:string)=>p.replace(/\/index\.html$/,'/')
    if(link.origin!==here.origin || page(link.pathname)!==page(here.pathname) || link.username || link.password || (link.hash && !link.hash.startsWith('#scenario=')))return
    // The receiver applies an allowlisted view locally. It never navigates to the pasted address.
    e.preventDefault()
    if(link.hash && !session.store.openScenario(link.hash).ok)return
    const {route,notice}=readView(link)
    navigate(route,undefined,Boolean(link.hash));if(notice)note(notice)
  })
  doc.addEventListener('view-close',e=>{
    e.preventDefault()
    const r=currentView(),old=toolOpener
    navigate(returnView(r))
    const fallback=root.querySelector<HTMLElement>(baseView(r).view==='showcase'?'.showcase-strip .handle':'.lab-tools button')
    const authored=r.from==='choice' && r.view==='lab'?buttonFor('field',r):undefined
    const focusTarget=[old,authored,fallback].find(el=>el?.getClientRects().length)
    focusTarget?.focus({preventScroll:true})
  })
  const choiceRoute=(shown:ReturnType<typeof scene.visibleView>):ViewRoute=>({view:'choice',projection:shown.projection,...(shown.presenting?{stage:'showcase' as const}:{}),...shown.choice})
  root.addEventListener('decision-label-change',()=>{
    const v=scene.visibleView()
    if(v.choice && v.guide===null)navigate(choiceRoute(v))
  })
  // Selecting a different square may already have written the accepted scenario. Finish that entry with the view.
  const beforeAction=new WeakMap<Event,ReturnType<Session['store']['getSnapshot']>>()
  for(const type of ['click','change','keydown'])root.addEventListener(type,e=>{beforeAction.set(e,session.store.getSnapshot())},true)
  const sceneIntent=(event:Event)=>{
    if(applying || !(event.target instanceof Element))return
    const el=event.target, native=el.closest<HTMLElement>('[data-do],[data-guide],[data-pick],.guide-seek input')??undefined
    const action=native?.dataset.do, current=currentView(), beforeGuide=current.view==='guide'
    if(event.type==='click' && el.closest('[data-copy-view]'))return
    const escape=event.type==='keydown' && (event as KeyboardEvent).key==='Escape'
    const projection=action==='flat'||(event.type==='change' && native?.dataset.pick==='projection')
    const choice=Boolean(el.closest('[data-square],[data-point],[data-hold],[data-dive],[data-inside],[data-sibling],[data-layer],[data-return],[data-root]')) ||
      ['select','open-selected','up-level','toggle-layer'].includes(action??'') || (event.type==='keydown' && current.view==='choice')
    const guide=action==='guide'||action==='close-guide-loading'||native?.hasAttribute('data-guide')||el.matches('.guide-seek input')||beforeGuide
    if (!escape&&!projection&&!guide&&!choice&&current.view!=='choice'&&action!=='present'&&action!=='exit')return
    queueMicrotask(()=>{
      if(applying)return
      const v=scene.visibleView(), now=currentView()
      const committed=beforeAction.has(event) && beforeAction.get(event)!==session.store.getSnapshot()
      if(v.guide!==null && guide) {
        const question=guideQuestions.find(q=>q===v.guide)
        const r=readingView(now,'guide')
        navigate({...r,...(question?{question}:{})},native);return
      }
      if(beforeGuide && now.view==='guide' && v.guide===null) {navigate(v.choice?choiceRoute(v):baseView(now));return}
      if(action==='present'||action==='exit'||(escape && v.presenting!==(baseView(now).view==='showcase'))) {navigate(v.choice?choiceRoute(v):{view:v.presenting?'showcase':'workspace',projection:v.projection},native);return}
      if(choice && v.choice) {navigate(choiceRoute(v),native,committed);return}
      if(now.view==='choice' && !v.choice) {navigate(baseView(now),native,committed);return}
      if(projection)navigate({...now,projection:v.projection},native)
    })
  }
  root.addEventListener('click',sceneIntent);root.addEventListener('change',sceneIntent)
  root.addEventListener('keydown',e=>{if(e.key==='Escape')sceneIntent(e)})
  const technical=root.querySelector<HTMLDetailsElement>('.point-card > details')!
  let technicalIntent=false
  technical.querySelector('summary')!.addEventListener('click',()=>{technicalIntent=true})
  technical.addEventListener('toggle',()=>{
    if(!technicalIntent)return
    technicalIntent=false
    const v=scene.visibleView()
    if(!applying && v.choice && v.guide===null)navigate(choiceRoute(v))
  })
  const table=root.querySelector<HTMLDetailsElement>('.comparison')!
  const summary=table.querySelector('summary')!
  let tableIntent=false
  summary.addEventListener('click',()=>{tableIntent=true})
  table.addEventListener('toggle',()=>{
    const r=currentView(),requested=tableIntent;tableIntent=false
    if(applying)return
    if(requested && table.open)navigate(readingView(r,'matrix'),summary)
    else if(!table.open && r.view==='matrix')navigate(baseView(r),summary)
  })
  const panels=[['rule','[data-rule-panel]'],['share','[data-share]']] as const
  for(const [pane,selector] of panels){
    const el=session.editor.querySelector<HTMLDetailsElement>(selector)!
    // Read the native state before the next input. Browsers can combine two quick toggle events.
    new MutationObserver(()=>{
      const r=currentView()
      if(r.view==='rules' && el.open!==(r.pane===pane))requestView({...r,pane:el.open?pane:undefined})
    }).observe(el,{attributes:true,attributeFilter:['open']})
  }
  function addCopy(parent:Element|null){
    if(!parent || parent.querySelector(':scope > [data-copy-view]'))return
    const b=doc.createElement('button');b.type='button';b.dataset.copyView='';b.textContent='Copy view link';parent.append(b)
  }
  addCopy(root.querySelector('.lab-tools'));addCopy(root.querySelector('.showcase-strip'));addCopy(root.querySelector('.close-top .return-tools'))
  const guide=root.querySelector('.guide-shell')!
  const addGuideCopy=()=>{addCopy(guide.querySelector('.invitation .guide-actions'));addCopy(guide.querySelector('.guide-player .guide-actions'))}
  new MutationObserver(addGuideCopy).observe(guide,{childList:true,subtree:true})
  doc.addEventListener('click',async e=>{
    const button=e.target instanceof Element?e.target.closest<HTMLElement>('[data-copy-view]'):null;if(!button)return
    const include=session.editor.querySelector<HTMLInputElement>('[data-assumptions]')!.checked
    const hash=session.store.shareHash(include)
    let message=button.parentElement?.querySelector<HTMLElement>(':scope > .view-copy-result')
    if(!message){message=doc.createElement('span');message.className='view-copy-result';message.setAttribute('role','status');button.after(message)}
    if(!hash.ok){message.textContent=hash.error.message+' '+hash.error.next;return}
    const r=currentView(), liveQuestion=r.view==='guide' ? guideQuestions.find(q=>q===scene.visibleView().guide) : undefined
    const url=viewAddress(location(),liveQuestion?{...r,question:liveQuestion}:r,hash.value)
    try {await win.navigator.clipboard.writeText(url.href);message.textContent='View link copied.'}
    catch {
      const label=doc.createElement('label'),field=doc.createElement('input');label.textContent='Copy this view link ';field.readOnly=true;field.value=url.href
      label.append(field);message.replaceChildren(label);field.focus();field.select()
    }
  })
}
