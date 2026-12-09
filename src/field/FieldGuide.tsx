import {actions} from '../production/recovery.ts'
import {useEffect,useId,useRef,useSyncExternalStore} from 'react'
import type {DecisionReading} from '../../study/engineering/reading-library.mjs'
import type {EngineeringPlan,Resource,ScenarioReading} from '../../study/field-guide.mjs'
import {engineeringPlan,guideReading} from './reading.ts'
import {cubeActivity} from '../../study/field-reading.mjs'
import {scenarios,loadScenario,readingFor,watchReadings} from './scenario'
import {isTopic,scenarioIds,topicNames,type Example,type Topic} from '../../study/field-location.mjs'
import './field.css'

type Selection={topic:Topic;example:Example}
interface Props extends Selection {
  local?:DecisionReading['activities'][string]
  area:string;outcome?:string;method?:string;preview:()=>void;show:(opener:HTMLElement)=>void
  change:(selection:Partial<Selection>)=>void
  selected?:EngineeringPlan|null
  select:(plan:EngineeringPlan|null)=>void
}

function References({items,labels=false}:{items:Resource[];labels?:boolean}) {
  return <ul className="engineering-links">{items.map(r=><li key={r.url}>
    {labels && <span>{r.standing}</span>}
    <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>
    <p>{r.use}</p>
  </li>)}</ul>
}
function Requirements({rows}:{rows:[string,string][]}) {
  return <dl>{rows.map(([name,text])=><div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
}
const readingCopy = {
  choose:'This reading is unavailable. Choose another scenario or open the learning page.',
  retry:'Try loading this scenario again or choose another one.',
  reopen:'Reopening this link loads the latest version and clears unfinished edits and the plan in your report.',
  loading:'Loading scenario…'
} as const
const topicIds=Object.keys(topicNames).filter(isTopic)
const symbols:Record<Example,string>={
  custody:'M2 9 12 3l10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  claims:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6',
  receipts:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 9h10M7 13h10M7 17h6',
  knowledge:'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-2 5 7 7',
  software:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  manufacturing:'M2 17h20M4 20h3m4 0h2m4 0h3M6 14V3h12v11ZM9 8l2 2 4-4',
  service:'M3 13v-2a9 9 0 0 1 18 0v6q0 4-6 4h-3M3 10h4v7H3Zm14 0h4v7h-4Z',
  procurement:'M4 3h16v18H4ZM7 8l1 1 2-3m3 2h4M7 15l1 1 2-3m3 2h4',
  infrastructure:'M2 12h5l3-8 4 16 3-8h5'
}
function ScenarioPicker({example,change}:Pick<Props,'example'|'change'>) {
  const compact=useRef<HTMLDetailsElement>(null)
  const step=(delta:number)=>change({example:scenarioIds[(scenarioIds.indexOf(example)+delta+scenarioIds.length)%scenarioIds.length]!})
  const choices=scenarioIds.map(id=><button type="button" key={id} data-scenario={id} aria-pressed={example===id}
    onClick={()=>{
      change({example:id})
      if(compact.current?.open) {
        compact.current.open=false
        const summary=compact.current.querySelector('summary')
        summary?.focus()
        summary?.scrollIntoView({block:'nearest'})
      }
    }}><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={symbols[id]}/></svg>{scenarios[id].area}</span>
      <strong>{scenarios[id].action}</strong></button>)
  return <>
    <div className="engineering-cards" role="group" aria-label="Scenario">{choices}</div>
    <div className="engineering-mobile">
      <div className="engineering-chooser" role="group" aria-label="Scenario">
        <button type="button" aria-label="Previous scenario" onClick={()=>step(-1)}>←</button>
        <details ref={compact}><summary><span>Scenario</span><strong>{scenarios[example].area}</strong></summary>
          <div className="engineering-options">{choices}</div>
        </details>
        <button type="button" aria-label="Next scenario" onClick={()=>step(1)}>→</button>
      </div>
    </div>
  </>
}

export function FieldGuide(props:Props) {
  const {example,topic,change}=props
  const uid=useId()
  const guide=useRef<HTMLElement>(null)
  const entry=useSyncExternalStore(watchReadings,()=>readingFor(example))
  const scenario=entry?.state==='ready' ? entry.reading : undefined
  const retrying=useRef<Example>()
  useEffect(()=>{
    if(retrying.current===example && entry?.state!=='loading' && document.activeElement===document.body) {
      guide.current?.querySelector<HTMLElement>('.engineering-intro h3')?.focus()
    }
    if(entry?.state!=='loading' || retrying.current!==example)retrying.current=undefined
  },[example,entry])
  function chooseTopic(id:Topic) {
    change({topic:id})
    const question=guide.current?.querySelector('article h4')
    if(question && question.getBoundingClientRect().top<0)question.scrollIntoView({block:'start'})
  }
  useEffect(()=>{
    // The tools mount below a full-height cube. Reveal the controls once, after the guide has height.
    guide.current?.parentElement?.scrollIntoView({block:'start'})
  },[])
  return <section className="field-guide" ref={guide} aria-labelledby={uid} data-field-case={scenario && topic} data-example={example}>
    <ScenarioPicker example={example} change={change}/>
    <div className="engineering-mobile engineering-label"><label htmlFor={uid+'-topic'}>Engineering topic</label>
      <select id={uid+'-topic'} value={topic} onChange={e=>{const id=e.currentTarget.value;if(isTopic(id))change({topic:id})}}>
        {topicIds.map(id=><option key={id} value={id}>{topicNames[id]}</option>)}
      </select>
    </div>
    {scenario
      ? <Reading {...props} scenario={scenario} uid={uid} chooseTopic={chooseTopic}/>
      : <div className="engineering-intro">
          <h3 id={uid} tabIndex={-1}>{scenarios[example].area}</h3>
          {entry?.state==='failed' ? <>
            <p role="alert">{readingCopy[entry.action]}</p>
            <button type="button" onClick={()=>{retrying.current=example;loadScenario(example,true)}}>{actions.retry}</button>
            <a className="reading-fallback" href={`/learn.html#field-${example}-${topic}`} target="_blank" rel="noopener noreferrer">Open learning page</a>
            {entry.retry && <>
              <p>{readingCopy.reopen}</p>
              <button type="button" onClick={()=>window.location.reload()}>{actions.reopen}</button>
            </>}
          </> : <p role="status">{readingCopy.loading}</p>}
        </div>}
  </section>
}

function Reading({scenario,topic,method,local,area,outcome,selected,select,preview,show,uid,chooseTopic}:
  Props & {scenario:ScenarioReading;uid:string;chooseTopic:(id:Topic)=>void}) {
  const reading=guideReading(scenario,topic)
  const {question,steps,tools,checks,sources,anchor}=reading
  const activity=local ? undefined : cubeActivity(area,outcome,method)
  const chosen=selected?.id===anchor
  return <>
    <div className="engineering-intro">
      <h3 id={uid} tabIndex={-1}>{scenario.question}</h3><p>{scenario.context}</p>
      <div className="engineering-actions">
        <span>Decision owner · {scenario.owner}</span>
        <button type="button" data-show-cube="" onClick={e=>show(e.currentTarget)}>Show on cube</button>
        <button type="button" onClick={preview}>Preview setup and funding</button>
      </div>
    </div>
    <div className="engineering-layout">
      <nav aria-label="Engineering topic">{topicIds.map(id=><button type="button" data-topic={id} key={id}
        aria-pressed={id===topic} onClick={()=>chooseTopic(id)}>{topicNames[id]}</button>)}</nav>
      <article>
        <h4 aria-live="polite" aria-atomic="true">{question}</h4>
        <Requirements rows={steps}/>
        <p className="engineering-tools"><strong>Example tools</strong> {tools}</p>
        <details className="engineering-checks">
          <summary>Technical details · {reading.topic}</summary>
          <Requirements rows={checks}/>
        </details>
        {local && <details className="field-method">
          <summary>From the cube · {local.values[0]}</summary>
          <h4>{local.values[0]} · {local.values[1]}</h4>
          <p>{local.action}</p><p><strong>{local.values[2]}</strong> · {local.fit}</p>
          <p>{local.probe}</p><p>{local.record}</p><p>{local.responsibility}</p>
          <a href={local.url} target="_blank" rel="noopener noreferrer">{local.values[2]} documentation</a>
        </details>}
        {activity && <details className="field-method">
          <summary>From the cube · {activity.task}</summary>
          <h4>{activity.task} · {activity.term}</h4>
          <p>{activity.context}</p><p><strong>{activity.method.name}</strong> · {activity.method.fit}</p>
          <p>{activity.method.alternative}</p><p>{activity.method.proof}</p>
          <a href={activity.technology.url} target="_blank" rel="noopener noreferrer">{activity.technology.source}</a>
        </details>}
        <section className="engineering-practice" aria-label="Related work">
          <References items={scenario.paths} labels/>
        </section>
        <details className="field-refs"><summary>Sources for {reading.topic} and {scenario.area}</summary><References items={sources}/></details>
        <div className="engineering-report">
          <button type="button" onClick={()=>select(chosen?null:engineeringPlan(reading))}>
            {chosen?'Remove plan from report':selected?'Replace plan in report':'Add plan to report'}
          </button>
          <p role="status">{selected?'In Cost and funding → Scenario summary · '+selected.title:'The report keeps your chosen plan for this visit.'}</p>
        </div>
        <a href={'./learn.html#'+anchor} target="_blank" rel="noopener noreferrer">Read this topic on the learning page</a>
      </article>
    </div>
  </>
}
