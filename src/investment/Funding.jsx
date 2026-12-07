import React from 'react'
import {Field,Grid,Group,Metric,PriceRange,Table} from './fields.jsx'
import {setupFor} from './contract.mjs'
import {Segment} from './Brief.jsx'
import {financing,stages} from './funding.mjs'
import {money,number,paidHours,quantity} from './model.mjs'

export function Funding({s,store}) {
  const [option,setOption]=React.useState('pilot')
  const v=s.preview??s,f=v.investment.funding,all=v.funding,r=all[option],c=v.investment.change
  const setup=setupFor(v.investment)
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  const baseline=setup?.variants[0].name
  const selected='funding.'+option+'.', loan=financing(f,r.total)
  const standing=x=>x.complete?money(x.total):money(x.known)+' known'
  return <>
    <div className="iw-metrics"><Metric label={stages[option]+' additional investment'} value={standing(r)} note={quantity(f.months,'months','month')+' · '+(r.owner||'Owner open')}/>
      <Metric label="Staffing above funded time" value={paidHours(r.gap)} note={money(r.extra)+' per month'}/></div>
    <Table caption="Same planning horizon · additional USD" headers={['Option','Funded hours / month','Required hours / month','Known total']} numeric={[1,2,3]}
      rows={Object.entries(all).map(([k,x])=>[stages[k],number(x.funded),number(x.hours),standing(x)])}/>
    {setup?<><p className="iw-note">The baseline uses {baseline} at {setup.a.share}% checked and {quantity(setup.a.pace,'checks per paid hour','check per paid hour')}. The pilot uses {setup.choice.name}. Both use the current incoming volume, loaded rate and funded hours. Enter rollout costs when the team can price them.</p>
      <p className="iw-callout">{v.receipt.prompt} Value of pilot work within funded hours · {money(all.pilot.monthlyFundedValue)} per month. The additional investment includes the service and uncovered hours.</p>
      <button type="button" className="iw-inline" disabled={Boolean(s.preview)} onClick={()=>store.openSetup()}>Change circumstances on the cube →</button>
    </>:<p className="iw-note">The baseline uses the opening example’s pace. The pilot uses the accepted queue. The rollout scales the queue by its stated share. Required time is valued in the operating receipt. Each initiative buys the hours left uncovered.</p>}
    <Segment label="Initiative to inspect" value={option} options={Object.entries(stages)} onChange={setOption}/>
    <Table caption={stages[option]+' investment · '+quantity(f.months,'months','month')} headers={['Line item','Timing','USD']} numeric={[2]} rows={[
      ...r.lines.map(x=>[x.label,x.detail,x.value===null && x.known>0?money(x.known)+' known':money(x.value)]),[<strong>Known total</strong>,r.complete?'All lines priced':'Partial • '+r.missing.join(', ')+' open',<strong>{money(r.known)}</strong>]]}/>
    {r.workValue!==0 && <p className="iw-note">Accepted change work amounts to {paidHours(c.hours)} at {money(c.rate)} per hour. {c.funding==='funded'?'Its owner identified a separate funded allocation.':'Its charge appears once in the initiative.'}</p>}
    <Group title="Adjust funding assumptions" open><Grid>
      {field('funding.months','Comparison horizon (months)')}{field('funding.fundedHours',setup?'Checking hours funded per month':'Reply checking hours funded per month')}
      {field(selected+'setup','One-time implementation (USD)')}{field(selected+'training','One-time training (USD)')}
      {field(selected+'recurring',(setup?.service??'Recurring service')+' (USD per month)')}{field(selected+'reserve','Reserve on this horizon (USD)')}
      {field(selected+'owner','Estimate owner',{kind:'text'})}
      {option==='rollout' && field('funding.rolloutShare','Rollout share of incoming volume (%)')}
    </Grid><PriceRange {...{s,store}} path={selected+'training'} label={'Adjust '+stages[option].toLowerCase()+' training (USD)'}/></Group>
    <Group title="Payment schedule and payback">
      <label className="iw-check"><input type="checkbox" checked={f.finance} onChange={e=>store.edit('funding.finance',e.target.checked)}/>Compare financing this initiative</label>
      {f.finance && <><Grid>{field('funding.principal','Financed principal (USD)')}{field('funding.term','Term (months)')}{field('funding.apr','Annual loan rate (%)')}</Grid>
        <Table caption="Level end-of-month payments · no fees" headers={['Payment reading','USD']} numeric={[1]} rows={[
          ['Principal financed',money(loan.principal)],['Monthly payment',money(loan.payment)],['Total repayments',money(loan.payments)],['Borrowing cost',money(loan.interest)],
          ['Initiative plus borrowing cost',money(loan.withInterest)]]}/>
        <p className="iw-note">Principal pays for part of the underlying initiative. Only interest increases its cost. The loan may extend beyond the planning horizon.</p>
      </>}
      {field('funding.monthlyBenefit','Defined gross benefit (USD per month)',{hint:'Leave open until the team can support a benefit.'})}
      <p>{r.payback===null?'Payback stays open without priced one-time costs and a positive monthly benefit after recurring costs.':'Approximate payback is '+quantity(r.payback,'months','month')+' if the monthly net benefit continues.'}</p>
    </Group>
  </>
}
