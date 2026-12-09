import {panelLoader,toolMessages,ToolError,type ToolFault} from './tool-loader'
import {actions,diagnose,requestDeadline,untilAborted} from './recovery'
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
  load: (attempt: number,signal:AbortSignal) => Promise<{default: ComponentType<ToolProps>}>
}

const tools = new Map<string, ProductionTool>([
  {id:'decision',label:'Rules and sharing',load:panelLoader('DecisionPanel',()=>import('./DecisionPanel'),import.meta.url)},
  {id:'investment',label:'Cost and funding',load:panelLoader('InvestmentPanel',()=>import('./InvestmentPanel'),import.meta.url)},
  {id:'setup',label:'Scenario preview',load:panelLoader('SetupPanel',()=>import('./SetupPanel'),import.meta.url)},
  {id:'field',label:'Engineering guide',load:panelLoader('FieldPanel',fieldPanel,import.meta.url)}
].map(tool => [tool.id, tool]))

export type OpenTool = {id: string; opener: HTMLElement}
type PanelState = {status: 'loading'} | {status: 'failed';stage:ToolFault} |
  {status: 'ready'; Content: ComponentType<ToolProps>}

class ToolBoundary extends Component<{retry: () => void; tried: boolean; children: ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  componentDidCatch() {diagnose('tools','render')}
  render() {
    return this.state.failed ? <ToolFailure stage="render" retry={this.props.retry} tried={this.props.tried}/> : this.props.children
  }
}

const reopenWarning='Reopening loads the decision in this link and clears unfinished edits and the plan in your report.'

function ToolFailure({stage,retry,tried}: {stage:ToolFault;retry: () => void; tried:boolean}) {
  return <>
    <p role="alert">{toolMessages[stage]}</p>
    {stage!=='release' && <button type="button" onClick={retry}>{actions.retry}</button>}
    {(tried || stage==='release') && <><p>{reopenWarning}</p>
      <button type="button" onClick={()=>window.location.reload()}>{actions.reopen}</button></>}
  </>
}

function ToolPanel({tool, scene, close}: ToolProps & {tool: ProductionTool}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [panel, setPanel] = useState<PanelState>({status: 'loading'})

  useEffect(() => {
    const owner=new AbortController()
    const timer=setTimeout(()=>owner.abort(),requestDeadline)
    let current=true
    void untilAborted(tool.load(attempt,owner.signal),owner.signal).then(
      ({default: Content}) => { if (current) setPanel({status: 'ready', Content}) },
      error => {
        if (!current) return
        const stage=owner.signal.aborted?'timeout':error instanceof ToolError?error.stage:'import'
        diagnose('tools',stage)
        setPanel({status:'failed',stage})
      }
    ).finally(()=>clearTimeout(timer))
    return () => {current=false;clearTimeout(timer);owner.abort()}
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
    <button type="button" onClick={close}>{actions.close}</button>
    {panel.status === 'loading' && <p role="status">{createElement('turning-cube')}Opening {tool.label}…</p>}
    {panel.status === 'failed' && <ToolFailure stage={panel.stage} retry={retry} tried={attempt>0}/>}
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
