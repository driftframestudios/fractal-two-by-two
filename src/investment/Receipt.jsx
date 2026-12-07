import React from 'react'
import {Field,Group,Grid,Metric,Table,focusField} from './fields.jsx'
import {money,number,paidHours,quantity} from './model.mjs'
import {quotient} from './contract.mjs'

function Human({s,store}) {
  const v=s.preview??s,h=v.investment.human,r=v.receipt.human,op=v.investment.operating
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  function mode(basis,unit) {
    const rawPace=basis==='productive'?quotient(r.effective,h.utilization===null?null:h.utilization/100):r.effective
    const direct=basis==='paid' && unit==='perHour'
    const entries=[['human.basis',basis],['human.unit',unit],['human.entry',direct?null:unit==='minutes'?quotient(60,rawPace):rawPace]]
    if(direct)entries.push(['work.pace',r.effective])
    store.editMany(entries)
  }
  const unitText=r.costPerReview>0 && r.costPerReview<1?money(r.costPerReview*1000)+' per 1,000 reviews':money(r.costPerReview)+' per review'
  return <Group title="Human work and time basis">
    <p>First review covers {number(op.reviewShare)}% of incoming requests, including cache hits. The loaded rate is {money(v.work.rate)} per paid hour.</p>
    <div className="iw-metrics"><Metric label="Effective pace" value={quantity(r.effective,'reviews per paid hour')}/>
      <Metric label="First review" value={unitText} note={money(r.batchCost)+' per 1,000 incoming requests across all passes'}/></div>
    <Grid>
      <div className="iw-field"><label htmlFor="iw-time-basis">Time basis</label><select id="iw-time-basis" value={h.basis} onChange={e=>mode(e.target.value,h.unit)}>
        <option value="paid">Per paid hour</option><option value="productive">Productive time only</option></select></div>
      <div className="iw-field"><label htmlFor="iw-pace-unit">Pace unit</label><select id="iw-pace-unit" value={h.unit} onChange={e=>mode(h.basis,e.target.value)}>
        <option value="perHour">Completed reviews per hour</option><option value="minutes">Minutes per review</option></select></div>
      {!(h.basis==='paid'&&h.unit==='perHour') && field('human.entry',h.unit==='minutes'?(h.basis==='paid'?'Paid minutes per review':'Productive minutes per review'):'Reviews per productive hour',
        {hint:h.unit==='minutes'?quantity(quotient(60,h.entry),'reviews per '+h.basis+' hour'):quantity(quotient(60,h.entry),'productive minutes per review')})}
      {h.basis==='productive' && field('human.utilization','Paid time available for reviews (%)',{hint:'The example starts at 100%. A cleared share leaves the productive-time conversion open.'})}
      {field('human.task','Task being timed',{kind:'text',wide:true})}
      {field('human.standing','Pace evidence',{choices:[['estimate','Planning estimate'],['sample','Observed sample']],onChoice:value=>store.editMany([['human.standing',value],...(value==='sample' && h.source==='Planning assumption supplied for this example'?[['human.source','']]:[])])})}
      {field('human.source','Source and sample window',{kind:'text'})}
    </Grid>
    <button type="button" className="iw-secondary" onClick={()=>store.openRack()}>Open Human work rack</button>
    <p className="iw-note">The rack edits the loaded hourly cost, direct paid-hour pace and monthly review count. Changing that count retains the sample share and scales incoming requests. A positive count starts a 100% sample when no positive share is available.</p>
    {r.status && <p className="iw-callout">{r.status}</p>}
  </Group>
}
export function Receipt({s,store}) {
  const v=s.preview??s,r=v.receipt,o=v.investment.operating,h=r.human
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  return <>
    <div className="iw-metrics"><Metric label={r.complete?'Monthly operating estimate':'Known monthly charges'} value={money(r.known)} note={r.complete?'USD · all priced components':'Partial estimate · '+r.missing.join(', ')+' open'}/>
      <Metric label="Paid review time" value={paidHours(h.totalHours)} note={quantity(h.demand,'first reviews')+' per month'}/></div>
    <Table caption={o.rateCard+' · '+o.period} headers={['Monthly charge','Eligible work','USD / month']} numeric={[2]} rows={[
      ...r.rows.map(line=>[line.label,line.basis,money(line.value)]),
      [<strong>Known total</strong>,r.complete?'All charges priced':'Partial • '+r.missing.join(', ')+' open',<strong>{money(r.known)}</strong>]]}/>
    {r.prompt && <p className="iw-callout">{r.prompt}</p>}
    {!!r.missingInputs.length && <div className="iw-issues"><strong>Complete the estimate</strong>{r.missingInputs.map(input=><button type="button" key={input.path+input.label} onClick={()=>focusField(input.path,store)}>Enter {input.label.toLowerCase()}</button>)}</div>}
    <Group title="Monthly workload and model prices"><Grid>
      {field('operating.incoming','Incoming requests per month')}
      {field('operating.reviewShare','Incoming requests reviewed (%)')}
      {field('operating.cacheShare','Requests served from cache (%)',{hint:'A cache hit avoids a model call.'})}
      {field('operating.inputTokens','Input tokens per model call')}
      {field('operating.outputTokens','Output tokens per model call')}
      {field('operating.inputPrice','Input price (USD per million tokens)')}
      {field('operating.outputPrice','Output price (USD per million tokens)')}
      {field('operating.retrievalShare','Model calls with one lookup (%)')}
      {field('operating.retrievalPrice','Retrieval (USD per 1,000 lookups)')}
      {field('operating.infrastructure','Fixed infrastructure (USD per month)')}
      {field('operating.reviewMultiple','Review-cost prompt multiplier',{hint:'Prompt when review cost exceeds this multiple of positive model cost.'})}
      {field('operating.rateCard','Rate card name',{kind:'text'})}
      {field('operating.period','Estimate period',{kind:'text'})}
    </Grid></Group>
    <Human s={s} store={store}/>
    <Group title="Second review or rework"><p>Only the share of first reviews routed to a second reviewer incurs this charge.</p>
      <Grid>{field('human.secondShare','First reviews routed again (%)')}{field('human.secondMinutes','Paid minutes per second review')}
      {field('human.secondRate','Second reviewer (USD per paid hour)')}</Grid>
      <p>{quantity(h.secondDemand,'second reviews')} · {paidHours(h.secondHours)} · {money(h.secondCost)} per month. Blended across first reviews, the two stages cost {money(h.blendedCost)} per reviewed task.</p>
    </Group>
    <button type="button" className="iw-inline" onClick={()=>store.open('funding')}>Compare required and funded hours →</button>
  </>
}
