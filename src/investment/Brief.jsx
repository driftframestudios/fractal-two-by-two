import React from 'react'
import {Field,Group,Grid,Metric,Table} from './fields.jsx'
import {setupFor} from './contract.mjs'
import {lenses,decisionLens} from './funding.mjs'
import {choices,money,netReading,number,quantity,paidHours} from './model.mjs'
import {methods,periods,readings} from '../../study/methods.mjs'

export function Segment({label,value,options,onChange}) {
  return <div className="iw-segment" role="group" aria-label={label}>{options.map(([id,name])=>
    <button key={id} type="button" aria-pressed={value===id} onClick={()=>onChange(id)}>{name}</button>)}</div>
}
export function Brief({s,store}) {
  const p=s.preview??s,i=p.investment,r=i.risk,risk=p.risk
  const [reading,setReading]=React.useState('rate')
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  const persona=s.context.persona??'Business leadership'
  const engineer=/engineer|technical/i.test(persona)
  const setup=setupFor(i),lens=decisionLens(s.lens,setup)
  const pilot=p.funding.pilot,h=p.receipt.human
  const sections=setup?{
    observation:<article key="obs" className="iw-reading"><small>{setup.work} · {i.human.standing==='sample'?'supplied pace':'planning assumption'}</small>
      <h4>{quantity(h.demand,setup.unit,setup.singular)} per month</h4>
      <p>{i.operating.reviewShare===null?'Share open':number(i.operating.reviewShare)+'% of incoming '+setup.unit} · {quantity(h.effective,'checks per paid hour','check per paid hour')}</p>
      <p className="iw-note">{i.human.source||'Source open'}</p></article>,
    impact:<article key="impact" className="iw-reading"><small>Additional pilot funding · {quantity(i.funding.months,'months','month')}</small>
      <h4>{pilot.complete?money(pilot.total):money(pilot.known)+' known'}</h4>
      <p>{paidHours(pilot.hours)} of checks each month. {paidHours(pilot.funded)} funded. Staffing above that allocation costs {money(pilot.extra)} a month.</p>
      <p className="iw-note">{setup.service} · {money(i.funding.pilot.recurring)} per month</p></article>,
    checkpoint:<article key="checkpoint" className="iw-reading"><small>{setup.owner}</small>
      <h4>{setup.choice.name}</h4><p>{setup.choice.step.why}</p>
      <p className="iw-note">{r.checkpoint}</p></article>,
    people:<article key="people" className="iw-reading"><small>People and adoption</small>
      <h4>{i.change.people||'People open'}</h4><p>{i.change.support||'Agree who will handle exceptions and when to call the decision owner.'}</p>
      <p className="iw-note">Readiness evidence · {i.change.readiness||'Open'}</p></article>
  }:{
    observation:<article key="obs" className="iw-reading"><small>Coverage observation · {r.coverageStanding==='observed'?'visitor-supplied':'illustrative inventory'}</small>
      <h4>{number(r.covered)} of {number(r.eligible)} hosts</h4><p>{r.observation}. {r.scope}.</p>
      <p className="iw-note">{r.source || 'Source open'} · {r.window || 'Window open'}</p></article>,
    impact:<article key="impact" className="iw-reading"><small>Modeled annual exposure · USD</small><h4>{risk.breakEvenDays===null?'Break-even open':quantity(risk.breakEvenDays,'avoided outage days','avoided outage day')+' to break even'}</h4>
      <p>At {money(r.lossPerDay)} per outage day, the program costs {money(r.annualProgram)} per year.</p>
      <p className="iw-note">{risk.lowNet===null && risk.highNet===null?'Avoided days remain open. Check incident history and how the program could change it.':netReading(risk.lowNet)+' to '+netReading(risk.highNet)+'. '+risk.exposureStanding+'.'}</p></article>,
    checkpoint:<article key="checkpoint" className="iw-reading"><small>Decision and recovery</small><h4>{risk.decision.label}</h4><p>{risk.decision.detail}</p><p className="iw-note">{r.owner || 'Owner open'} · {r.checkpoint || 'Checkpoint open'}</p></article>,
    people:<article key="people" className="iw-reading"><small>People and adoption</small><h4>{i.change.people || 'People open'}</h4><p>{i.change.support || 'Planned support open'}</p><p className="iw-note">Readiness evidence · {i.change.readiness || 'Open'}</p></article>
  }
  const order=[...new Set([lens.first,...(engineer?['observation','checkpoint','impact','people']:['impact','checkpoint','observation','people'])])]
  return <>
    <Segment label="Decision brief audience" value={engineer?'AI engineering':'Business leadership'} options={[['Business leadership','Business leadership'],['AI engineering','AI engineering']]} onChange={v=>store.setPersona(v)}/>
    <div className="iw-field"><label htmlFor="iw-lens">Interpretive lens</label><select id="iw-lens" value={s.lens} onChange={e=>store.setLens(e.target.value)}>
      {Object.entries(lenses).map(([id,l])=><option key={id} value={id}>{l.label}</option>)}</select>
      <span className="iw-hint">Changing emphasis preserves accepted costs, evidence and history.</span></div>
    {s.lens!==s.investment.lens && <button type="button" className="iw-secondary" onClick={()=>store.acceptLens()}>Use this lens in the shared scenario</button>}
    <div className="iw-prompt"><small>{lens.label}</small><h4>{lens.question}</h4></div>
    <div className="iw-readings">{order.map(k=>sections[k])}</div>
    {setup?<Group title="Pilot checkpoint">
      <p>{setup.q}</p>
      <Grid>{field('risk.checkpoint','Question to resolve before expanding',{kind:'text',wide:true})}</Grid>
    </Group>:<>
    <p className="iw-note">Baseline · Manual maintenance and exception handling. Dependency · {r.dependency}</p>
    <Group title="Compare the annual risk trade-off">
      <Table caption="Options for the service owner" headers={['Option','Action and evidence']} rows={Object.values(choices).map(c=>[c.label,c.detail])}/>
      <Grid>{field('risk.choice','Decision to carry forward',{choices:Object.entries(choices).map(([k,c])=>[k,c.label])})}
        {field('risk.owner','Accountable decision owner',{kind:'text'})}
        {field('risk.lossPerDay','Gross interruption cost (USD per outage day)')}
        {field('risk.annualProgram','Incremental program cost (USD per year)')}
        {field('risk.incidentBasis','Basis for avoided days',{wide:true,choices:[['coverage','Coverage only · impact open'],['scenario','Illustrative sensitivity range'],['records','Supplied incident evidence']],onChoice:value=>{
          const entries=[['risk.incidentBasis',value]]
          if(value==='records' && r.incidentSource.startsWith('Illustrative sensitivity'))entries.push(['risk.incidentSource',''])
          if(value==='scenario' && !r.incidentSource)entries.push(['risk.incidentSource','Illustrative sensitivity range of one to three avoided outage days per year'])
          store.editMany(entries)
        }})}
        {r.incidentBasis!=='coverage' && <>
          {field('risk.avoidedLow','Lower avoided outage days per year')}{field('risk.avoidedHigh','Upper avoided outage days per year')}
          {field('risk.incidentSource','Incident evidence or causal assumption',{kind:'text',wide:true})}</>}
      </Grid>
      <Table caption="One-year conditional effect" headers={['Measure','Lower case','Upper case']} numeric={[1,2]} rows={[
        ['Avoided outage days',number(risk.lowDays),number(risk.highDays)],['Gross avoided loss',money(risk.lowGross),money(risk.highGross)],
        ['Net annual effect',netReading(risk.lowNet),netReading(risk.highNet)]]}/>
      <p className="iw-note">{risk.exposureStanding}. Both alternatives use the same loss rate and annual program cost. A patch record by itself cannot establish the number of avoided outages.</p>
    </Group>
    <Group title="Coverage evidence and review point"><Grid>
      {field('risk.covered','Hosts with an in-window patch record')}{field('risk.eligible','In-scope production hosts')}
      {field('risk.coverageStanding','Observation standing',{choices:[['illustrative','Illustrative inventory'],['observed','Visitor-supplied observation']],onChoice:value=>store.editMany([['risk.coverageStanding',value],...(value==='observed' && r.source==='Illustrative maintenance register'?[['risk.source','']]:[])])})}
      {field('risk.observation','What was observed',{kind:'text',wide:true})}
      {field('risk.source','Observation source',{kind:'text'})}{field('risk.scope','Coverage scope',{kind:'text'})}
      {field('risk.window','Measurement window',{kind:'text'})}{field('risk.dependency','Rollout dependency',{kind:'text'})}
      {field('risk.checkpoint','When to revisit the decision',{kind:'text',wide:true})}
    </Grid></Group>
    <Group title="Failure rate and review workload"><p>One set of test records can inform two decisions.</p>
      <Segment label="Test record reading" value={reading} onChange={setReading} options={[['rate','Failure rate'],['volume','Review workload']]}/>
      <p>{readings[reading][1]}</p><Table caption="SECOM test records · 2008" headers={['Observation window',reading==='rate'?'Share failed':'Failed tests','Failed / tested']} numeric={[1,2]} rows={periods.map(row=>[row.name,reading==='rate'?number(100*row.failed/row.tested)+'%':number(row.failed),number(row.failed)+' / '+number(row.tested)])}/>
      <p className="iw-note">July covers part of the month. <a href={methods.workload.url} target="_blank" rel="noreferrer">{methods.workload.reference}</a></p>
    </Group>
    </>}
    <button type="button" className="iw-inline" onClick={()=>store.open('proposals')}>Prepare change work for this decision →</button>
  </>
}
