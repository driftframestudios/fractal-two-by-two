import type {decisionScene} from '../../study/scene.mjs'
import type {Session} from './session'
import {baseView,guideQuestions,readView,readingView,viewAddress,type ViewRoute} from './view-url.ts'
import {currentView,displayView,onViewRequest,requestView} from './view-state.ts'

const toolFor={rules:'decision',lab:'field',cost:'investment'} as const
export interface ToolHost {
  reveal(id:string|null,opener?:HTMLElement):void
  connect(fn:(id:string,opener:HTMLElement)=>void):void
}
export function mountViewNavigation(root:HTMLElement,scene:typeof decisionScene,session:Session,tools:ToolHost) {
  const doc=root.ownerDocument,win=doc.defaultView!
  const location=()=>new URL(win.location.href)
  let applying=false, previousTool:string|null=null, previousOpener:HTMLElement|undefined
  const announce=doc.createElement('p')
  announce.className='view-route-notice';announce.setAttribute('role','status');announce.hidden=true;root.after(announce)
  const note=(message?:string)=>{announce.textContent=message??'';announce.hidden=!message}
  function apply(route:ViewRoute,opener?:HTMLElement,manual=false) {
    applying=true
    try {
      if(opener)previousOpener=opener
      displayView(route)
      scene.revealView({manual,presenting:baseView(route).view==='showcase',projection:route.projection,matrix:route.view==='matrix',guide:route.view==='guide'?(route.question??''):null})
      const tool=route.view==='rules'||route.view==='lab'||route.view==='cost'?toolFor[route.view]:null
      if(tool!==previousTool || (tool && opener)){
        const target=tool?(opener??root.querySelector<HTMLElement>('.lab-tools [data-tool='+tool+']')??root):undefined
        tools.reveal(tool,target)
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
    if(view)navigate(readingView(currentView(),view),opener)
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
    note(notice);navigate(route,undefined,Boolean(link.hash))
  })
  doc.addEventListener('view-close',e=>{
    e.preventDefault()
    const old=previousOpener;navigate(baseView(currentView()))
    const fallback=root.querySelector<HTMLElement>(currentView().view==='showcase'?'.showcase-strip .handle':'.lab-tools button')
    const focusTarget=old?.getClientRects().length?old:fallback;focusTarget?.focus({preventScroll:true})
  })
  const sceneIntent=(event:Event)=>{
    if(applying || !(event.target instanceof Element))return
    const el=event.target, native=el.closest<HTMLElement>('[data-do],[data-guide],[data-pick],.guide-seek input')??undefined
    const action=native?.dataset.do, current=currentView(), beforeGuide=current.view==='guide'
    if(el.closest('[data-copy-view]'))return
    const projection=action==='flat'||(event.type==='change' && native?.dataset.pick==='projection')
    const guide=action==='guide'||action==='close-guide-loading'||native?.hasAttribute('data-guide')||el.matches('.guide-seek input')||beforeGuide
    if (!projection&&!guide&&action!=='present'&&action!=='exit')return
    queueMicrotask(()=>{
      if(applying)return
      const v=scene.visibleView(), now=currentView()
      if(v.guide!==null && guide) {
        const question=guideQuestions.find(q=>q===v.guide)
        const r=readingView(now,'guide')
        navigate({...r,...(question?{question}:{})},native);return
      }
      if(beforeGuide && now.view==='guide' && v.guide===null) {navigate(baseView(now));return}
      if(action==='present'||action==='exit') {navigate({view:v.presenting?'showcase':'workspace',projection:v.projection},native);return}
      if(projection)navigate({...now,projection:v.projection},native)
    })
  }
  root.addEventListener('click',sceneIntent);root.addEventListener('change',sceneIntent)
  root.addEventListener('keydown',e=>{if(e.key==='Escape' && currentView().view==='guide')sceneIntent(e)})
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
    let requested=false
    // Wait for the native disclosure to settle. Restoring its open attribute does not add history.
    el.querySelector('summary')!.addEventListener('click',()=>{requested=true})
    el.addEventListener('toggle',()=>{
      if(!requested)return
      requested=false
      const r=currentView();if(r.view==='rules')requestView({...r,pane:el.open?pane:undefined})
    })
  }
  function addCopy(parent:Element|null){
    if(!parent || parent.querySelector(':scope > [data-copy-view]'))return
    const b=doc.createElement('button');b.type='button';b.dataset.copyView='';b.textContent='Copy view link';parent.append(b)
  }
  addCopy(root.querySelector('.lab-tools'));addCopy(root.querySelector('.showcase-strip'))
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
