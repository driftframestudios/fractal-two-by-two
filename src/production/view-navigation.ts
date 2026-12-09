import {loadScenario} from '../field/scenario'
import {guideExample} from '../../study/field-location.mjs'
import type {decisionScene} from '../../study/scene.mjs'
import type {Session} from './session'
import {baseView,choiceReading,guideQuestions,readView,readingView,returnView,viewAddress,type ViewRoute} from './view-url.ts'
import {currentView,displayView,onViewRequest,requestView} from './view-state.ts'

const routeCopy={
  method:'This method is unavailable for the accepted choice. Open its Engineering guide to explore related topics.',
  choice:'This close-up is unavailable for the accepted choice. Choose a square and one of its activities.',
  history:'The browser kept the previous address. Open Rules and sharing to save your decision.',
  share:'The browser kept the original address. Use Rules and sharing to send the decision.',
} as const

const toolFor={rules:'decision',engineering:'field',cost:'investment'} as const
const routeTool=(r:ViewRoute)=>r.setup?'setup':r.view==='rules'||r.view==='engineering'||r.view==='cost'?toolFor[r.view]:null
export function initialTool(url:URL) {
  const {route}=readView(url)
  const id=!route.demo && routeTool(route)
  if(id==='field' && route.example)loadScenario(route.example)
  return id
}
export interface ToolHost {
  prepare(id:string):void
  reveal(id:string|null,opener?:HTMLElement):void
  connect(fn:(id:string,opener:HTMLElement)=>void):void
  suspend(hidden:boolean):void
}
export function mountViewNavigation(root:HTMLElement,scene:typeof decisionScene,session:Session,tools:ToolHost,entryHash:string) {
  const doc=root.ownerDocument,win=doc.defaultView!
  const location=()=>new URL(win.location.href)
  let applying=false, previousTool:string|null=null, toolOpener:HTMLElement|undefined
  let demoOpener:HTMLElement|undefined
  const announce=doc.createElement('p')
  announce.className='view-route-notice';announce.setAttribute('role','status');announce.hidden=true;root.after(announce)
  const note=(message?:string)=>{announce.textContent=message??'';announce.hidden=!message}
  function buttonFor(tool:string,route:ViewRoute) {
    if(tool==='setup')tool='field'
    const selector=route.from==='choice' && tool==='field'?'.point-card':baseView(route).view==='showcase'?'.presentation-tools':'.lab-tools'
    return root.querySelector<HTMLElement>(selector+' [data-tool='+tool+']')??root
  }
  function apply(route:ViewRoute,opener?:HTMLElement,manual=false) {
    applying=true
    try {
      const previous=currentView()
      if(previous.demo) {
        scene.showDemo(null)
        if(previousTool)tools.suspend(false)
      }
      let rewrite=false
      if(route.view==='engineering') {
        const actual=scene.engineeringReading(route.method)
        if(!actual) {
          route=baseView(route);rewrite=true
          note(routeCopy.method)
        } else if(!route.topic || !route.example) {
          const topic=route.topic??actual.topic, {area,outcomeId}=scene.describe()
          route={...route,topic,example:route.example??guideExample(topic,area,outcomeId,route.method)};rewrite=true
        }
      }
      if(route.demo) {
        // Keep the source mounted so native disclosures and unfinished amounts survive the demonstration.
        if(previousTool && routeTool(route)!==previousTool){tools.reveal(null);previousTool=null}
        if(previousTool)tools.suspend(true)
        demoOpener=opener??doc.querySelector<HTMLElement>('#production-tools [data-show-cube]')??undefined
        displayView(route)
        scene.showDemo({source:route.view==='cost'?'cost':route.setup?'setup':'engineering',
          example:route.example,variant:route.demo==='alternative'?1:0,play:Boolean(opener)})
        return
      }
      const show=(r:ViewRoute)=>{
        const under=r.from==='choice'?returnView(r):r
        return scene.revealView({manual,presenting:baseView(r).view==='showcase',projection:r.projection,matrix:r.view==='matrix',
          guide:r.view==='guide'?(r.question??''):null,choice:under.view==='choice'?under:undefined,closeChoice:under.view!=='choice' && r.view!=='guide'})
      }
      if(!show(route)) {
        route=baseView(route);show(route);rewrite=true
        note(routeCopy.choice)
      }
      if(rewrite) {
        const here=location()
        try{win.history.replaceState(win.history.state,'',viewAddress(here,route,here.hash).href)}catch {/* The decision remains available. */}
      }
      const nextTool=routeTool(route)
      if(nextTool==='field' && route.example)loadScenario(route.example)
      displayView(route)
      if(nextTool!==previousTool || (nextTool && opener)){
        toolOpener=nextTool?(opener??buttonFor(nextTool,route)):undefined
        tools.reveal(nextTool,toolOpener)
      }
      if(route.view==='rules') {
        const panel=session.editor.querySelector<HTMLDetailsElement>('[data-rule-panel]')!,share=session.editor.querySelector<HTMLDetailsElement>('[data-share]')!
        panel.open=route.pane==='rule';share.open=route.pane==='share'
      }
      if(previous.demo && nextTool===previousTool && demoOpener?.isConnected) {
        demoOpener.focus({preventScroll:true})
        demoOpener.scrollIntoView({block:'center'})
      }
      demoOpener=undefined
      previousTool=nextTool
    } finally {applying=false}
  }
  function navigate(route:ViewRoute,opener?:HTMLElement,replace=false) {
    if(applying)return
    const here=location(), url=viewAddress(here,route,here.hash)
    const current=viewAddress(here,currentView(),here.hash)
    if(current.search===url.search)return
    note()
    try {
      // An identical pasted link can be a new entry. Only our own push has a reading directly behind it.
      const state={...win.history.state}
      if (route.demo && opener && !replace) state.adjustableDemo=true
      else delete state.adjustableDemo
      win.history[replace?'replaceState':'pushState'](state,'',url.href)
    } catch {note(routeCopy.history)}
    apply(route,opener)
  }
  const choiceRoute=(shown:ReturnType<typeof scene.visibleView>):ViewRoute=>({view:'choice',projection:shown.projection,...(shown.presenting?{stage:'showcase' as const}:{}),...shown.choice})
  function restore(initial=false){
    const here=location(), {route,notice}=readView(here)
    // People share the browser address directly. Keep only recognized view settings on entry.
    const clean=viewAddress(here,route,here.hash)
    note(notice)
    if(clean.href!==here.href){
      try{win.history.replaceState(win.history.state,'',clean.href)}
      catch {note(routeCopy.share)}
    }
    if (initial && !notice && !clean.search && !entryHash.startsWith('#scenario=')) {
      const opening=scene.visibleView()
      if (opening.choice && opening.guide===null) {
        // A different square already pushed its decision. Finish that history entry
        // so one Back returns to the original cube, even on a slow connection.
        navigate(choiceRoute(opening),undefined,clean.hash!==entryHash && Boolean(clean.hash))
        return
      }
    }
    apply(route,undefined,true)
  }
  onViewRequest(navigate)
  restore(true)
  tools.connect((id,opener)=>{
    const view=id==='decision'?'rules':id==='field'?'engineering':id==='investment'?'cost':undefined
    if(!view)return
    const current=currentView(),origin=current.view==='choice'?current:current.from==='choice'?returnView(current):undefined
    let next=readingView(current,view)
    if(origin)next={...next,from:'choice',...choiceReading(origin)}
    if(view==='engineering') {
      // Open the selected activity even when the pointer has moved to another tile.
      const method=origin?.activity??(opener.closest('.point-card')?scene.describe().activityId:undefined)
      const actual=scene.engineeringReading(method)
      const accepted=session.store.getSnapshot().setup
      if(accepted && !method)next={...next,topic:accepted.topic,example:accepted.example}
      else if(actual)next={...next,...actual,...(accepted?{example:accepted.example}:{})}
    }
    navigate(next,opener)
  })
  win.addEventListener('popstate',()=>restore())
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
    const authored=r.from==='choice' && r.view==='engineering'?buttonFor('field',r):undefined
    const focusTarget=[old,authored,fallback].find(el=>el?.getClientRects().length)
    focusTarget?.focus({preventScroll:true})
  })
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
    const action=native?.dataset.do, current=currentView(), beforeGuide=current.view==='guide'||Boolean(current.demo)
    const escape=event.type==='keydown' && (event as KeyboardEvent).key==='Escape'
    const projection=action==='flat'||(event.type==='change' && native?.dataset.pick==='projection')
    const choice=Boolean(el.closest('[data-square],[data-point],[data-resume-preview],[data-dive],[data-inside],[data-sibling],[data-layer],[data-reading],[data-terms],[data-return],[data-root]')) ||
      ['select','open-selected','up-level','toggle-layer'].includes(action??'') || (event.type==='keydown' && current.view==='choice')
    const guide=action==='guide'||action==='close-guide-loading'||native?.hasAttribute('data-guide')||el.matches('.guide-seek input')||beforeGuide
    if (!escape&&!projection&&!guide&&!choice&&current.view!=='choice'&&action!=='present'&&action!=='exit')return
    queueMicrotask(()=>{
      if(applying)return
      const v=scene.visibleView(), now=currentView()
      const committed=beforeAction.has(event) && beforeAction.get(event)!==session.store.getSnapshot()
      if(now.demo) {
        if(v.guide===null) {
          // Back returns to the mounted reading. A fresh link can open the same reading here.
          if(demoOpener?.isConnected && win.history.state?.adjustableDemo===true)win.history.back()
          else navigate({...now,demo:undefined},undefined,true)
        }
        return
      }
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
    if(applying || r.demo || r.view==='guide')return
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
}
