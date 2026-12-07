import React from 'react'
import {Field,Group,Grid,Metric,Table,focusField} from './fields.jsx'
import {money,number,paidHours,quantity,workUnits} from './model.mjs'
import {quotient,setupFor} from './contract.mjs'

function Human({s,store}) {
  const v=s.preview??s,h=v.investment.human,r=v.receipt.human,op=v.investment.operating
  const u=workUnits(v.investment),setup=setupFor(v.investment)
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  function mode(basis,unit) {
    const rawPace=basis==='productive'?quotient(r.effective,h.utilization===null?null:h.utilization/100):r.effective
    const direct=basis==='paid' && unit==='perHour'
    const entries=[['human.basis',basis],['human.unit',unit],['human.entry',direct?null:unit==='minutes'?quotient(60,rawPace):rawPace]]
    if(direct)entries.push(['work.pace',r.effective])
    store.editMany(entries)
  }
  const unitText=r.costPerReview>0 && r.costPerReview<1?money(r.costPerReview*1000)+' per 1,000 '+u.checked:money(r.costPerReview)+' per '+u.one
  return <Group title="Human work and time basis">
    <p>{setup?setup.choice.step.why:'A person checks an AI-drafted reply before it is sent.'} The first check covers {op.reviewShare===null?'an open share':number(op.reviewShare)+'%'} of incoming {u.unit}{setup?'':', including cache hits'}. The loaded rate is {money(v.work.rate)} per paid hour.</p>
    <div className="iw-metrics"><Metric label="Effective pace" value={quantity(r.effective,u.checked+' per paid hour',u.one+' per paid hour')}/>
      <Metric label="First check" value={unitText} note={money(r.batchCost)+' per 1,000 incoming '+u.unit+' across all passes'}/></div>
    <Grid>
      <div className="iw-field"><label htmlFor="iw-time-basis">Time basis</label><select id="iw-time-basis" value={h.basis} onChange={e=>mode(e.target.value,h.unit)}>
        <option value="paid">Per paid hour</option><option value="productive">Productive time only</option></select></div>
      <div className="iw-field"><label htmlFor="iw-pace-unit">Pace unit</label><select id="iw-pace-unit" value={h.unit} onChange={e=>mode(h.basis,e.target.value)}>
        <option value="perHour">{u.work} per hour</option><option value="minutes">Minutes per {u.one}</option></select></div>
      {!(h.basis==='paid'&&h.unit==='perHour') && field('human.entry',h.unit==='minutes'?(h.basis==='paid'?'Paid':'Productive')+' minutes per '+u.one:u.work+' per productive hour',
        {hint:h.unit==='minutes'?quantity(quotient(60,h.entry),u.checked+' per '+h.basis+' hour'):quantity(quotient(60,h.entry),'productive minutes per '+u.one)})}
      {h.basis==='productive' && field('human.utilization','Paid time available for checks (%)',{hint:'The example starts at 100%. A cleared share leaves the productive-time conversion open.'})}
      {field('human.task','Task being timed',{kind:'text',wide:true})}
      {field('human.standing','Pace evidence',{choices:[['estimate','Planning estimate'],['sample','Observed sample']],onChoice:value=>store.editMany([['human.standing',value],...(value==='sample' && h.source==='Planning assumption supplied for this example'?[['human.source','']]:[])])})}
      {field('human.source','Source and sample window',{kind:'text'})}
    </Grid>
    <button type="button" className="iw-secondary" onClick={()=>store.openRack()}>Open Human work rack</button>
    <p className="iw-note">The rack edits hourly cost, direct paid-hour pace and the monthly number of checks. Changing that number scales incoming volume at the same share. A positive count starts a 100% sample when the share is zero or open.</p>
    {r.status && <p className="iw-callout">{r.status}</p>}
  </Group>
}
export function Receipt({s,store}) {
  const v=s.preview??s,r=v.receipt,o=v.investment.operating,h=r.human
  const u=workUnits(v.investment),setup=setupFor(v.investment)
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  return <>
    <div className="iw-metrics"><Metric label={r.complete?'Monthly operating estimate':'Known monthly charges'} value={money(r.known)} note={r.complete?'USD · all priced components':'Partial estimate · '+r.missing.join(', ')+' open'}/>
      <Metric label={setup?'Paid time for checks':'Paid time checking replies'} value={paidHours(h.totalHours)} note={quantity(h.demand,u.checked,u.one)+' per month'}/></div>
    <Table caption={o.rateCard+' · '+o.period} headers={['Monthly charge','Eligible work','USD / month']} numeric={[2]} rows={[
      ...r.rows.map(line=>[line.label,line.basis,money(line.value)]),
      [<strong>Known total</strong>,r.complete?'All charges priced':'Partial • '+r.missing.join(', ')+' open',<strong>{money(r.known)}</strong>]]}/>
    {r.prompt && <p className="iw-callout">{r.prompt}</p>}
    {!!r.missingInputs.length && <div className="iw-issues"><strong>Complete the estimate</strong>{r.missingInputs.map(input=><button type="button" key={input.path+input.label} onClick={()=>focusField(input.path,store)}>Enter {input.label.toLowerCase()}</button>)}</div>}
    {setup?<Group title="Monthly workload and service cost" open>
      <Grid>
        {field('operating.incoming',u.incoming+' per month')}
        {setup.choice.all?<p>{setup.choice.name} requires checking every {u.single}.</p>:field('operating.reviewShare',u.work+' (%)')}
        {field('work.rate','Loaded cost (USD per paid hour)')}
        {v.investment.human.basis==='paid'&&v.investment.human.unit==='perHour'&&field('work.pace',u.work+' per paid hour')}
        {field('funding.pilot.recurring',setup.service+' (USD per month)',{wide:true,hint:'The pilot includes this same monthly charge.'})}
      </Grid>
      <p className="iw-note">The receipt values all checking time. Funding shows what the team needs beyond hours already covered.</p>
    </Group>:<Group title="Monthly workload and model prices"><Grid>
      {field('operating.incoming','Incoming requests per month')}
      {field('operating.reviewShare','Incoming requests with replies checked (%)')}
      {field('operating.cacheShare','Requests served from cache (%)',{hint:'A cache hit avoids a model call.'})}
      {field('operating.inputTokens','Input tokens per model call')}
      {field('operating.outputTokens','Output tokens per model call')}
      {field('operating.inputPrice','Input price (USD per million tokens)')}
      {field('operating.outputPrice','Output price (USD per million tokens)')}
      {field('operating.retrievalShare','Model calls with one lookup (%)')}
      {field('operating.retrievalPrice','Retrieval (USD per 1,000 lookups)')}
      {field('operating.infrastructure','Fixed infrastructure (USD per month)')}
      {field('operating.reviewMultiple','Reply checking cost prompt multiplier',{hint:'Prompt when reply checking cost exceeds this multiple of positive model cost.'})}
      {field('operating.rateCard','Rate card name',{kind:'text'})}
      {field('operating.period','Estimate period',{kind:'text'})}
    </Grid></Group>}
    <Human s={s} store={store}/>
    <Group title="Second check or rework"><p>The second pass applies to a share of the first checks.</p>
      <Grid>{field('human.secondShare','First checks requiring another pass (%)')}{field('human.secondMinutes','Paid minutes per second check')}
      {field('human.secondRate','Second reviewer (USD per paid hour)')}</Grid>
      <p>{quantity(h.secondDemand,'second checks')} · {paidHours(h.secondHours)} · {money(h.secondCost)} per month. Across both stages, the average cost is {money(h.blendedCost)} per {u.one}.</p>
    </Group>
    <button type="button" className="iw-inline" onClick={()=>store.open('funding')}>Compare required and funded hours →</button>
  </>
}
