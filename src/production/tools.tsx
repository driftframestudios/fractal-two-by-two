import {fieldPanel} from './field-loader'
import {createElement, Component, useEffect, useRef, useState, type ComponentType, type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'

export interface ToolProps {
  scene: HTMLElement
  close: () => void
}

export interface ProductionTool {
  id: string
  label: string
  load: (attempt: number) => Promise<{default: ComponentType<ToolProps>}>
}

type PanelModule = {default: ComponentType<ToolProps>}
type PanelFile = 'DecisionPanel'|'InvestmentPanel'|'FieldPanel'|'SetupPanel'
type BundleEntry = {file:string; css?:string[]}

// Browsers remember failed module imports. Retry the same build's entry with a fresh URL.
function panelLoader(name:PanelFile, first:()=>Promise<PanelModule>):ProductionTool['load'] {
  let recovered: PanelModule | undefined
  return async attempt=>{
    if (!attempt) return recovered ?? first()
    let url:URL
    if (import.meta.env.DEV) {
      url=new URL(name+'.tsx',import.meta.url)
    } else {
      const response=await fetch('/bundle-manifest.json',{cache:'no-cache'})
      if (!response.ok) throw new Error('The build manifest is unavailable.')
      const manifest=await response.json() as Record<string,BundleEntry>
      const running=new URL(import.meta.url).pathname
      if (!Object.values(manifest).some(resource=>'/'+resource.file===running)) throw new Error('Reopen this view to use the current build.')
      const entry=manifest['../src/production/'+name+'.tsx']
      if (!entry || !new RegExp('^assets/'+name+'-[\\w-]+\\.js$').test(entry.file)) throw new Error('The tool is unavailable in this build.')
      url=new URL('/'+entry.file,location.origin)
      for (const file of entry.css??[]) {
        if (!/^assets\/[\w-]+\.css$/.test(file)) throw new Error('The tool stylesheet is unavailable.')
        const path='/'+file
        const previous=[...document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')].filter(el=>new URL(el.href).pathname===path)
        if (previous.some(el=>el.sheet)) continue
        const sheet=document.createElement('link')
        sheet.rel='stylesheet';sheet.href=path+'?retry='+attempt
        await new Promise<void>((done,fail)=>{
          sheet.onload=()=>{previous.forEach(el=>el.remove());done()}
          sheet.onerror=()=>{sheet.remove();fail(new Error('The tool stylesheet is unavailable.'))}
          document.head.append(sheet)
        })
      }
    }
    url.searchParams.set('retry',String(attempt))
    recovered = await import(/* @vite-ignore */ url.href) as PanelModule
    return recovered
  }
}

const tools = new Map<string, ProductionTool>([
  {id:'decision',label:'Rules and sharing',load:panelLoader('DecisionPanel',()=>import('./DecisionPanel'))},
  {id:'investment',label:'Cost and funding',load:panelLoader('InvestmentPanel',()=>import('./InvestmentPanel'))},
  {id:'setup',label:'Scenario preview',load:panelLoader('SetupPanel',()=>import('./SetupPanel'))},
  {id:'field',label:'Engineering guide',load:panelLoader('FieldPanel',fieldPanel)}
].map(tool => [tool.id, tool]))

export type OpenTool = {id: string; opener: HTMLElement}
type PanelState = {status: 'loading'} | {status: 'failed'} |
  {status: 'ready'; Content: ComponentType<ToolProps>}

class ToolBoundary extends Component<{retry: () => void; tried: boolean; children: ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  render() {
    return this.state.failed ? <ToolFailure retry={this.props.retry} tried={this.props.tried}/> : this.props.children
  }
}

function ToolFailure({retry,tried}: {retry: () => void; tried:boolean}) {
  return <>
    <p role="alert">This tool couldn’t open. Your current choice is still available.</p>
    <button type="button" onClick={retry}>Try again</button>
    {tried && <><p>Reopening this view keeps the accepted decision and clears unfinished edits.</p>
      <button type="button" onClick={()=>window.location.reload()}>Reopen view</button></>}
  </>
}

function ToolPanel({tool, scene, close}: ToolProps & {tool: ProductionTool}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [panel, setPanel] = useState<PanelState>({status: 'loading'})

  useEffect(() => {
    let current = true
    void Promise.resolve().then(() => tool.load(attempt)).then(
      ({default: Content}) => { if (current) setPanel({status: 'ready', Content}) },
      () => { if (current) setPanel({status: 'failed'}) }
    )
    return () => { current = false }
  }, [tool, attempt])

  useEffect(() => {
    const title = heading.current
    title?.focus({preventScroll:true})
    title?.parentElement?.scrollIntoView({block:'nearest'})
  }, [tool, attempt])

  function retry() {
    setPanel({status: 'loading'})
    setAttempt(attempt + 1)
  }

  return <section aria-labelledby="production-tool-title" onKeyDown={event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const details=event.target instanceof Element ? event.target.closest<HTMLDetailsElement>('details[open]'):null
    event.preventDefault()
    event.stopPropagation()
    if (details) { details.open=false; details.querySelector('summary')?.focus() }
    else close()
  }}>
    <h2 id="production-tool-title" tabIndex={-1} ref={heading}>{tool.label}</h2>
    <button type="button" onClick={close}>Close</button>
    {panel.status === 'loading' && <p role="status">{createElement('turning-cube')}Opening {tool.label}…</p>}
    {panel.status === 'failed' && <ToolFailure retry={retry} tried={attempt>0}/>}
    {panel.status === 'ready' && <ToolBoundary key={attempt} retry={retry} tried={attempt>0}>
      <panel.Content scene={scene} close={close}/>
    </ToolBoundary>}
  </section>
}

export function mountTools(scene: HTMLElement, host: HTMLElement) {
  const root = createRoot(host)
  return (request: OpenTool|null) => {
    if(!request){root.render(null);host.hidden=true;return}
    const {id,opener}=request
    const tool = tools.get(id)
    if (!tool) return
    function close() {
      const event=new Event('view-close',{bubbles:true,cancelable:true})
      if(!host.dispatchEvent(event))return
      root.render(null)
      host.hidden = true
      opener.focus({preventScroll: true})
    }
    host.hidden = false
    root.render(<ToolPanel key={tool.id} tool={tool} scene={scene} close={close}/>)
  }
}
