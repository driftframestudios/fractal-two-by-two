// The URL selects known UI readings. It cannot name a module, host, record or draft input.
export const surfaces=['workspace','showcase','matrix','rules','lab','cost','guide'] as const
export const projections=['cube','square','isometric'] as const
export const costPanes=['receipt','brief','funding','proposals','report'] as const
export const labCases=['methods','sources','access','memory','burst','workflow','benchmark','release','workload'] as const
export const guideQuestions=['areas','release','work'] as const
export type Surface=typeof surfaces[number]
export type Projection=typeof projections[number]
export type CostPane=typeof costPanes[number]
export interface ViewRoute {
  view:Surface; projection:Projection; stage?:'showcase'; pane?:'rule'|'share'|CostPane
  case?:typeof labCases[number];question?:typeof guideQuestions[number]
}
export const workspace=():ViewRoute=>({view:'workspace',projection:'cube'})
const inList=<T extends string>(s:unknown,list:readonly T[]):s is T=>typeof s==='string' && list.includes(s as T)
const routeKeys=['view','projection','stage','pane','case','question'] as const
export function readView(url:URL):{route:ViewRoute;notice?:string} {
  const p=url.searchParams
  const fallback=()=>({route:workspace(),notice:'This view is unavailable. Workspace is open with your accepted decision.'})
  if(url.search.length>2048 || routeKeys.some(k=>p.getAll(k).length>1))return fallback()
  const view=p.get('view')??'workspace',projection=p.get('projection')??'cube'
  if(!inList(view,surfaces)||!inList(projection,projections))return fallback()
  const route:ViewRoute={view,projection}
  const stage=p.get('stage'),pane=p.get('pane'),item=p.get('case'),q=p.get('question')
  if(stage!==null){if(stage!=='showcase'||!['rules','lab','cost','guide'].includes(view))return fallback();route.stage='showcase'}
  if(pane!==null){
    if(view==='rules' && inList(pane,['rule','share'] as const))route.pane=pane
    else if(view==='cost' && inList(pane,costPanes))route.pane=pane
    else return fallback()
  }
  if(item!==null){if(view!=='lab'||!inList(item,labCases))return fallback();route.case=item}
  if(q!==null){if(view!=='guide'||!inList(q,guideQuestions))return fallback();route.question=q}
  return {route}
}
export function viewAddress(base:URL,route:ViewRoute,hash:string):URL {
  const url=new URL(base.pathname,base.origin)
  if(route.view!=='workspace')url.searchParams.set('view',route.view)
  if(route.projection!=='cube')url.searchParams.set('projection',route.projection)
  for(const k of ['stage','pane','case','question'] as const)if(route[k])url.searchParams.set(k,route[k]!)
  if(hash.startsWith('#scenario='))url.hash=hash
  return url
}
export const baseView=(route:ViewRoute):ViewRoute=>({view:route.stage==='showcase'||route.view==='showcase'?'showcase':'workspace',projection:route.projection})
export const readingView=(route:ViewRoute,view:Surface):ViewRoute=>({view,projection:route.projection,...(baseView(route).view==='showcase' && ['rules','lab','cost','guide'].includes(view)?{stage:'showcase' as const}:{})})
