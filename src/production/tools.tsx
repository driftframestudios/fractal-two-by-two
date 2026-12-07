import {Component, useEffect, useRef, useState, type ComponentType, type ReactNode} from 'react'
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

export const tools: readonly ProductionTool[] = [
  {id:'decision',label:'Rules and sharing',load:()=>import('./DecisionPanel')},
  {id:'investment',label:'Cost and funding',load:()=>import('./InvestmentPanel')},
  {id:'field',label:'Technical lab',load:()=>import('./FieldPanel')}
]

export type OpenTool = {id: string; opener: HTMLElement}
type PanelState = {status: 'loading'} | {status: 'failed'} |
  {status: 'ready'; Content: ComponentType<ToolProps>}

class ToolBoundary extends Component<{retry: () => void; children: ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() { return {failed: true} }
  render() {
    return this.state.failed ? <ToolFailure retry={this.props.retry}/> : this.props.children
  }
}

function ToolFailure({retry}: {retry: () => void}) {
  return <>
    <p role="alert">This tool couldn’t open. Your current choice is still available.</p>
    <button type="button" onClick={retry}>Try again</button>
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

  useEffect(() => { heading.current?.focus() }, [tool, attempt])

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
    <button type="button" onClick={close}>Close</button> <button type="button" data-copy-view="">Copy view link</button>
    {panel.status === 'loading' && <p role="status">Opening {tool.label}…</p>}
    {panel.status === 'failed' && <ToolFailure retry={retry}/>}
    {panel.status === 'ready' && <ToolBoundary key={attempt} retry={retry}>
      <panel.Content scene={scene} close={close}/>
    </ToolBoundary>}
  </section>
}

export function mountTools(scene: HTMLElement, host: HTMLElement) {
  const root = createRoot(host)
  return (request: OpenTool|null) => {
    if(!request){root.render(null);host.hidden=true;return}
    const {id,opener}=request
    const tool = tools.find(item => item.id === id)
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
