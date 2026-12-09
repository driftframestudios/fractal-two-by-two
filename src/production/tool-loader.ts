import {isRecord} from '../decision/types.ts'
import type {ProductionTool} from './tools'
import {untilAborted} from './recovery.ts'

type PanelFile = 'DecisionPanel'|'InvestmentPanel'|'FieldPanel'|'SetupPanel'
export const toolMessages = {
  import:'This tool couldn’t open. Your current choice is still available.',
  timeout:'This tool is taking too long to open. Try again or keep working on the cube.',
  manifest:'We couldn’t check the current version. Try again in a moment.',
  release:'The site has changed since you opened this page.',
  stylesheet:'The tool’s layout couldn’t load. Try again to restore it.',
  render:'This panel stopped responding. Try opening it again.'
} as const
export type ToolFault = keyof typeof toolMessages
export class ToolError extends Error {
  readonly stage:ToolFault
  constructor(stage:ToolFault) {
    super(toolMessages[stage])
    this.stage=stage
  }
}

async function currentEntry(name:PanelFile,running:string,signal:AbortSignal) {
  let manifest:unknown
  try {
    const response=await fetch('/bundle-manifest.json',{cache:'no-cache',signal})
    if (!response.ok) throw new ToolError('manifest')
    manifest=await response.json()
  } catch {throw new ToolError('manifest')}
  if (!isRecord(manifest)) throw new ToolError('manifest')
  const entry=manifest['../src/production/'+name+'.tsx']
  if (!isRecord(entry) || typeof entry.file!=='string' || !new RegExp('^assets/'+name+'-[\\w-]+\\.js$').test(entry.file))
    throw new ToolError('manifest')
  if (!Object.values(manifest).some(resource=>isRecord(resource) && '/'+resource.file===running))
    throw new ToolError('release')
  const css=entry.css??[]
  if (!Array.isArray(css) || !css.every(file=>typeof file==='string' && /^assets\/[\w-]+\.css$/.test(file)))
    throw new ToolError('stylesheet')
  return {file:entry.file,css}
}

async function restoreSheet(path:string,attempt:number,signal:AbortSignal) {
  const previous=[...document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')].filter(el=>new URL(el.href).pathname===path)
  // Chrome can retain an inaccessible sheet after the stylesheet request failed.
  if (previous.some(el=>{
    try {return el.href.startsWith(location.origin+'/') && !!el.sheet?.cssRules.length}
    catch {return false}
  })) return
  signal.throwIfAborted()
  const sheet=document.createElement('link')
  sheet.rel='stylesheet'
  sheet.href=path+'?retry='+attempt
  try {
    await untilAborted(new Promise<void>((resolve,reject)=>{
      sheet.onload=()=>resolve()
      sheet.onerror=()=>reject(new ToolError('stylesheet'))
      document.head.append(sheet)
    }),signal)
    previous.forEach(el=>el.remove())
  } catch (error) {
    sheet.remove()
    throw error
  }
}

// Browsers remember failed imports. Retry only an entry belonging to the running build.
export function panelLoader(name:PanelFile,first:()=>ReturnType<ProductionTool['load']>,moduleUrl:string):ProductionTool['load'] {
  let ready:Awaited<ReturnType<typeof first>>|undefined
  let started=false, retry=0
  return async (attempt,signal)=>{
    if (!attempt && ready) return ready
    // A remount resets the panel counter. Vite still remembers a failed CSS preload.
    if (!started) {
      started=true
      const loaded=await first()
      signal.throwIfAborted()
      ready=loaded
      return loaded
    }
    const request=++retry
    let url:URL
    if (import.meta.env.DEV) url=new URL(name+'.tsx',moduleUrl)
    else {
      const entry=await currentEntry(name,new URL(moduleUrl).pathname,signal)
      url=new URL('/'+entry.file,location.origin)
      for (const file of entry.css) await restoreSheet('/'+file,request,signal)
    }
    signal.throwIfAborted()
    url.searchParams.set('retry',String(request))
    const loaded=await import(/* @vite-ignore */ url.href)
    signal.throwIfAborted()
    ready=loaded
    return loaded
  }
}
