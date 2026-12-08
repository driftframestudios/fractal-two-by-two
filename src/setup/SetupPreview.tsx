import {useEffect,useId,useMemo,useRef,useState} from 'react'
import {setups,type SetupDefinition,type SetupInputs} from '../../study/engineering/setups.mjs'
import {scenarioIds,topicNames,isTopic} from '../../study/field-location.mjs'
import {money,paidHours} from '../investment/model.mjs'
import {Turns,usePlayback} from './Turns'
import {type CurrentSetup,type Field,type Variant,type Estimate,complete,count,estimate,fieldKey,readDraft,routeFor,startingDrafts,volume} from './preview'
import './setup.css'

interface Props {
  example:string
  topic:string
  variant:Variant
  change:(example:string,variant:Variant)=>void
  back:()=>void
  show:(opener:HTMLElement)=>void
  apply:(inputs:SetupInputs)=>string|undefined
  current?:CurrentSetup
  blocked?:string
}

function Picker({example,change}:Pick<Props,'example'|'change'>) {
  function move(direction:number) {
    const i=scenarioIds.findIndex(id=>id===example)
    change(scenarioIds[(i+scenarioIds.length+direction)%scenarioIds.length],0)
  }
  return <div className="setup-picker" role="group" aria-label="Scenario">
    <button type="button" aria-label="Previous scenario" onClick={()=>move(-1)}>←</button>
    <label><span>Scenario</span><strong aria-hidden="true">{setups[example].name}</strong>
      <select value={example} onChange={e=>change(e.currentTarget.value,0)}>
        {scenarioIds.map(id=><option key={id} value={id}>{setups[id].name}</option>)}
      </select>
    </label>
    <button type="button" aria-label="Next scenario" onClick={()=>move(1)}>→</button>
  </div>
}

function delta(total:number|null,before:number|null) {
  if(total===null||before===null)return 'Comparison open'
  const change=Math.round(total-before)
  return change===0?'Same funding':'Preview needs '+money(Math.abs(change))+(change>0?' more':' less')
}

interface Review {
  c:SetupDefinition
  variant:Variant
  budget:Estimate
}
function Comparison({before,after,accepted}:{before:Review;after:Review;accepted?:CurrentSetup}) {
  const {c,variant,budget}=after
  const comparison=before.budget
  const total=accepted?.pilot===undefined?comparison.pilot.total:accepted.pilot
  const hours=accepted?.paidHours===undefined?comparison.pilot.hours:accepted.paidHours
  const extra=accepted?.extra===undefined?comparison.pilot.extra:accepted.extra
  const a=routeFor(before.c,before.variant),b=routeFor(c,variant)
  const rows=[
    ...a.map(({title},i)=>['Turn '+(i+1),accepted?.turns?.[i]??title,b[i].title]),
    ['Monthly volume',volume(before.c,comparison.inputs.n),volume(c,budget.inputs.n)],
    ['Share checked',count(comparison.inputs.share)+'%',count(budget.inputs.share)+'%'],
    ['Checks per paid hour',count(comparison.inputs.pace),count(budget.inputs.pace)],
    ['Cost per paid hour',money(comparison.inputs.price),money(budget.inputs.price)],
    ['Paid hours needed per month',count(hours),count(budget.pilot.hours)],
    ['Funded hours per month',count(comparison.inputs.funded),count(budget.inputs.funded)],
    ['Setup and training',money(comparison.inputs.setup+comparison.inputs.train),money(budget.inputs.setup+budget.inputs.train)],
    ['Service per month',money(comparison.inputs.svc),money(budget.inputs.svc)],
    ['Extra staffing per month',money(extra),money(budget.pilot.extra)],
    ['Additional funding for 3 months',money(total),money(budget.pilot.total)]
  ]
  return <details className="setup-compare">
    <summary>Compare with {accepted?'my setup':before.c.variants[before.variant].name} · <span>{delta(budget.pilot.total,total)}</span></summary>
    <table><thead><tr><th scope="col">Decision</th>
      <th scope="col">{accepted?'In use':'Alternative'} · {before.c.name}<br/>{before.c.variants[before.variant].name}</th>
      <th scope="col">Preview · {c.name}<br/>{c.variants[variant].name}</th>
    </tr></thead><tbody>{rows.map(([label,old,next])=>
      <tr key={label}><th scope="row">{label}</th><td>{old}</td><td>{next===old?next:<strong>{next}</strong>}</td></tr>)}
    </tbody></table>
    <p><strong>What to check</strong> · {c.checkpoint}</p>
  </details>
}

const capitalize=(text:string)=>text.charAt(0).toUpperCase()+text.slice(1)
function Budget({c,variant,draft,estimate:result,edit}:{c:SetupDefinition;variant:Variant;draft:ReturnType<typeof readDraft>
  estimate?:Estimate;edit:(key:Field,value:string)=>void}) {
  const uid=useId()
  const {inputs:a,raw,errors}=draft
  const full=c.variants[variant].all
  const human=result?.human,pilot=result?.pilot
  const difference=pilot?.hours==null?null:pilot.hours-a.funded
  const ceiling=Math.ceil(Math.max(20,c.a.funded*2.5,pilot?.hours??0,a.funded)/10)*10
  const labels:Record<Field,string>={n:capitalize(c.unit)+' per month',share:c.work+' (%)',funded:'Funded hours per month',
    pace:'Checks per paid hour',price:'Cost per paid hour ($)',setup:'Setup ($)',train:'Training ($)',svc:'Fixed service per month ($)'}
  const number=(key:Field)=><label key={key}>{labels[key]}
    <input type="number" inputMode="decimal" step="any" min={0} max={key==='share'?100:undefined} required
      data-edit={key} value={raw[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key]?uid+key:undefined}
      onChange={e=>edit(key,e.currentTarget.value)}/>
    {errors[key]&&<span id={uid+key}>{errors[key]}</span>}
  </label>
  const range=(key:'share'|'funded',label:string,max:number,suffix:string)=><div className="setup-range">
    <div className="setup-between"><label htmlFor={uid+'-'+key}>{label}</label>
      <strong>{errors[key]?'Open':count(a[key])+suffix}</strong></div>
    <input id={uid+'-'+key} type="range" min="0" max={max} step="1" value={a[key]}
      aria-valuetext={count(a[key])+suffix} onChange={e=>edit(key,e.currentTarget.value)}/>
  </div>
  return <section className="setup-money" aria-label="Cost and funding">
    <div className="setup-between"><h4>Cost and funding</h4><small>Example · USD</small></div>
    {full?<p className="setup-required">{c.work} · 100% required</p>:range('share',c.work,100,'%')}
    {human&&<p>{count(human.demand)} of {volume(c,a.n)} per month</p>}
    {range('funded',labels.funded,ceiling,' h')}
    {pilot&&human&&<>
      <p>{paidHours(pilot.hours)} needed · {difference===null?'Open':difference>0?paidHours(difference)+' to fund':
        difference<0?paidHours(-difference)+' available':'Fully covered'}</p>
      <p>{count(a.pace)} {a.pace===1?'check':'checks'} per paid hour at {money(a.price)}/hour</p>
      <p className="setup-limit">Funded capacity · {volume(c,human.fundedCapacity)} per month</p>
      <div className="setup-total" aria-live="polite" aria-atomic="true">Additional funding for 3 months<strong>{money(pilot.total)}</strong></div>
      <dl>
        <div><dt>Setup and training</dt><dd>{money(a.setup+a.train)} once</dd></div>
        <div><dt>{c.service} per month</dt><dd>{money(a.svc)}</dd></div>
        <div><dt>Extra staffing per month</dt><dd>{money(pilot.extra)}</dd></div>
      </dl>
    </>}
    {!result&&<p role="alert">Open Adjust assumptions and check the highlighted values to see the estimate.</p>}
    <details className="setup-inputs">
      <summary>Adjust assumptions</summary>
      <div>{number('n')}{number('pace')}{number('price')}{number('funded')}{!full&&number('share')}
        {number('setup')}{number('train')}{number('svc')}</div>
      {human&&<p>All checking time costs {money(human.totalCost)} per month. The estimate includes only the portion above funded hours.</p>}
    </details>
  </section>
}

export default function SetupPreview({example,topic,variant,change,back,show,apply,current,blocked}:Props) {
  const host=useRef<HTMLElement>(null)
  const [drafts,setDrafts]=useState(()=>startingDrafts(current))
  const [problem,setProblem]=useState('')
  const c=setups[example],choice=c.variants[variant]
  const play=usePlayback(example,variant)
  const turns=useMemo(()=>routeFor(c,variant),[c,variant])
  const draft=readDraft(c,variant,drafts)
  const result=draft.valid?estimate(c,variant,draft.inputs):undefined
  const other=variant===0?1:0
  const alternative=readDraft(c,other,drafts)
  const before:Review|undefined=complete(current?.inputs)&&current?{c:setups[current.example],variant:current.variant,
    budget:estimate(setups[current.example],current.variant,current.inputs)}:alternative.valid?
    {c,variant:other,budget:estimate(c,other,alternative.inputs)}:undefined

  useEffect(()=>{
    host.current?.parentElement?.scrollIntoView({block:'start'})
    host.current?.querySelector('button')?.focus({preventScroll:true})
  },[])
  useEffect(()=>setProblem(''),[example,variant])
  function edit(k:Field,value:string) {
    if(play.playing)play.finish()
    setDrafts(old=>({...old,[fieldKey(c,variant,k)]:value}))
    setProblem('')
  }
  function accept() {
    play.finish()
    if(!blocked&&result)setProblem(apply(draft.inputs)??'')
  }
  return <section className="setup-preview" ref={host} aria-label="Cube setup preview" data-example={example} data-variant={variant}>
    <div className="setup-nav">
      <button type="button" onClick={back}><span aria-hidden="true">← </span>Back to guide</button>
      <Picker example={example} change={change}/>
      <button type="button" onClick={play.toggle}>{play.label}</button>
      <button type="button" data-show-cube="" onClick={e=>{play.seek(play.step);show(e.currentTarget)}}>Show on cube</button>
    </div>
    <div className="setup-question"><span>{c.owner} · <span>{isTopic(topic)?topicNames[topic]:topic}</span></span><h3>{c.q}</h3></div>
    <div className="setup-columns">
      <fieldset className="setup-policy">
        <legend>{c.policy}</legend>
        <div>{([0,1] as const).map(i=><button key={i} type="button" data-policy={i} aria-pressed={i===variant}
          onClick={()=>i===variant?play.seek(2):change(example,i)}>{c.variants[i].name}</button>)}</div>
        <p>Extra funding · 3 months <strong>{money(result?.pilot.total??null)}</strong></p>
      </fieldset>
      <Turns turns={turns} play={play}/>
      <Budget c={c} variant={variant} draft={draft} estimate={result} edit={edit}/>
    </div>
    {current&&!complete(current.inputs)&&<p>Some values in your current setup are open. Compare the two circumstances here, or complete your current estimate in Cost and funding.</p>}
    {before&&result&&<Comparison before={before} after={{c,variant,budget:result}} accepted={complete(current?.inputs)?current:undefined}/>}
    <div className="setup-action">
      <div><strong>{choice.name} · {turns[2].title}</strong>
        <p>Start a fresh pilot with all three choices and these assumptions. Undo restores your previous setup.</p>
        {(blocked||problem)&&<p role="alert">{blocked||problem}</p>}
      </div>
      <button type="button" onClick={accept} disabled={!result||!!blocked}>Use this setup</button>
    </div>
  </section>
}
