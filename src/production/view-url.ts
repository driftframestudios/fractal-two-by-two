// The URL selects known UI readings. It cannot name a module, host, record or draft input.
import {isGuideMethod,isTopic,scenarioIds,type Topic,type Example} from '../../study/field-location.mjs'
export const surfaces=['workspace','showcase','matrix','rules','engineering','cost','guide','choice'] as const
export const projections=['cube','square','isometric'] as const
export const costPanes=['receipt','brief','funding','proposals','report'] as const
export const guideQuestions=['areas','release','work'] as const
export type Surface=typeof surfaces[number]
export type Projection=typeof projections[number]
export type CostPane=typeof costPanes[number]
export const choiceFacets=['case','implementation','alternative','check','tool','evidence','owner'] as const
export interface ChoiceReading {activity?:string;level?:'implementation';facet?:typeof choiceFacets[number];labels?:'technology';technical?:'open';faces?:string;terms?:'general'}
export interface ViewRoute extends ChoiceReading {
  view:Surface; projection:Projection; stage?:'showcase'; pane?:'rule'|'share'|CostPane
  demo?:'primary'|'alternative'|'work';setup?:'primary'|'alternative';topic?:Topic;example?:Example;method?:string;from?:'choice';question?:typeof guideQuestions[number]
}
export const workspace=():ViewRoute=>({view:'workspace',projection:'cube'})
const inList=<T extends string>(s:unknown,list:readonly T[]):s is T=>typeof s==='string' && list.includes(s as T)
const unavailableView='This view is unavailable. Workspace is open with your accepted decision.'
const routeKeys=['view','case','projection','stage','pane','topic','example','setup','demo','method','question','from','activity','level','facet','labels','technical','faces','terms'] as const
export function readView(url:URL):{route:ViewRoute;notice?:string} {
  const p=url.searchParams
  const fallback=()=>({route:workspace(),notice:unavailableView})
  if(url.search.length>2048 || routeKeys.some(k=>p.getAll(k).length>1))return fallback()
  const legacy=p.get('view')==='lab'
  const view=legacy?'engineering':p.get('view')??'workspace',projection=p.get('projection')??'cube'
  if(!inList(view,surfaces)||!inList(projection,projections))return fallback()
  const route:ViewRoute={view,projection}
  const stage=p.get('stage'),pane=p.get('pane'),item=p.get(legacy?'case':'topic'),example=p.get('example'),q=p.get('question')
  if(stage!==null){if(stage!=='showcase'||!['rules','engineering','cost','guide','choice'].includes(view))return fallback();route.stage='showcase'}
  if(pane!==null){
    if(view==='rules' && inList(pane,['rule','share'] as const))route.pane=pane
    else if(view==='cost' && inList(pane,costPanes))route.pane=pane
    else return fallback()
  }
  if(p.has(legacy?'topic':'case'))return fallback()
  if(item!==null){if(view!=='engineering'||!isTopic(item))return fallback();route.topic=item}
  if(example!==null){if(view!=='engineering'||!inList(example,scenarioIds))return fallback();route.example=example}
  const setup=p.get('setup')
  if(setup!==null) {
    if(legacy||view!=='engineering'||!route.example||!route.topic||!inList(setup,['primary','alternative'] as const))return fallback()
    route.setup=setup
  }
  const demo=p.get('demo')
  if(demo!==null) {
    if(view==='cost' && !pane && demo==='work')route.demo=demo
    else if(!legacy && view==='engineering' && route.example && route.topic &&
      (demo==='primary'||demo==='alternative') && (!route.setup||demo===route.setup))route.demo=demo
    else return fallback()
  }
  const method=p.get('method'),from=p.get('from')
  if(method!==null){if(view!=='engineering'||!isGuideMethod(method))return fallback();route.method=method}
  if(from!==null){if(from!=='choice'||!['engineering','rules','cost'].includes(view))return fallback();route.from=from}
  if(q!==null){if(view!=='guide'||!inList(q,guideQuestions))return fallback();route.question=q}
  const activity=p.get('activity'),level=p.get('level'),facet=p.get('facet'),labels=p.get('labels'),technical=p.get('technical'),faces=p.get('faces'),terms=p.get('terms')
  if([activity,level,facet,labels,technical,faces,terms].some(v=>v!==null) && view!=='choice' && !route.from)return fallback()
  // The receiving face also checks this ID against the four activities authored for its selected outcome.
  if(activity!==null){if(!/^[a-z][a-z0-9-]{0,31}$/.test(activity))return fallback();route.activity=activity}
  if(level!==null){if(level!=='implementation'||!activity)return fallback();route.level=level}
  if(facet!==null){if(!level||!inList(facet,choiceFacets))return fallback();route.facet=facet}
  if(labels!==null){if(labels!=='technology')return fallback();route.labels=labels}
  if(faces!==null){if(!/^[a-x]{4}$/.test(faces))return fallback();route.faces=faces}
  if(terms!==null){if(terms!=='general')return fallback();route.terms=terms}
  if(technical!==null){if(technical!=='open'||!activity)return fallback();route.technical=technical}
  return {route}
}
export function viewAddress(base:URL,route:ViewRoute,hash:string):URL {
  const url=new URL(base.pathname,base.origin)
  if(route.view!=='workspace')url.searchParams.set('view',route.view)
  if(route.projection!=='cube')url.searchParams.set('projection',route.projection)
  for(const k of ['stage','pane','topic','example','setup','demo','method','question','from','activity','level','facet','labels','technical','faces','terms'] as const)if(route[k])url.searchParams.set(k,route[k]!)
  if(hash.startsWith('#scenario='))url.hash=hash
  return url
}
export const baseView=(route:ViewRoute):ViewRoute=>({view:route.stage==='showcase'||route.view==='showcase'?'showcase':'workspace',projection:route.projection})
export const readingView=(route:ViewRoute,view:Surface):ViewRoute=>({view,projection:route.projection,...(baseView(route).view==='showcase' && ['rules','engineering','cost','guide','choice'].includes(view)?{stage:'showcase' as const}:{})})
// Only accepted, named reading dimensions can accompany a tool back to the cube.
export function choiceReading(r:ChoiceReading):ChoiceReading {
  const {activity,level,facet,labels,technical,faces,terms}=r
  return {activity,level,facet,labels,technical,faces,terms}
}
export const returnView=(r:ViewRoute):ViewRoute=>r.from==='choice'
  ? {view:'choice',projection:r.projection,stage:r.stage,...choiceReading(r)} : baseView(r)
