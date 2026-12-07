import React from 'react'
import {PreviewCube} from './PreviewCube.jsx'
import {Field,Grid,Group,Metric} from './fields.jsx'
import {presets} from './proposals.mjs'
import {money,paidHours} from './model.mjs'
import {product,setupFor} from './contract.mjs'

export function Proposals({s,store}) {
  const v=s.preview??s,c=v.investment.change
  const setup=setupFor(s.investment)
  const field=(path,label,props)=><Field {...{s,store,path,label,...props}}/>
  return <>
    <p className="iw-intro">Try a change against revision {s.revision}. The cube and accepted receipt keep their current assumptions until you apply it.</p>
    {s.preview && <PreviewCube s={s}/>}
    {setup?<div className="iw-preset-grid">
      <button type="button" className="iw-preset" disabled={Boolean(s.preview)} onClick={()=>store.openSetup()}>
        <small>{setup.policy}</small><strong>Change circumstances</strong><span>Compare {setup.variants[0].name} and {setup.variants[1].name} on the cube.</span>
      </button>
      <button type="button" className="iw-preset" disabled={Boolean(s.preview)||v.receipt.human.totalHours===null} onClick={()=>store.edit('funding.fundedHours',Math.ceil(v.receipt.human.totalHours),{label:'Cover all planned checks'})}>
        <small>Capacity</small><strong>Cover all planned checks</strong><span>Try setting aside enough paid hours from an existing budget. Confirm the allocation with the {setup.owner.toLowerCase()}.</span>
      </button>
    </div>:<div className="iw-preset-grid">{Object.entries(presets).map(([id,p])=><button type="button" className="iw-preset" key={id} disabled={Boolean(s.preview)} onClick={()=>store.stage(id)}>
      <small>{p.kind} · v1</small><strong>{p.label}</strong><span>{p.summary}</span></button>)}</div>}
    {s.preview && <p className="iw-note">Apply or cancel the current preview to start a different example.</p>}
    <Group title="Plan the change with the team">
      <Grid>{field('change.people','Affected people',{kind:'text'})}{field('change.process','Process that changes',{kind:'text'})}
        {field('change.owner','Accountable work owner',{kind:'text'})}{field('change.support','Planned support',{kind:'text'})}
        {field('change.readiness','Observed readiness and source',{kind:'text',wide:true})}
        {field('change.checkpoint','Review checkpoint',{kind:'text'})}{field('change.measure','Outcome measure',{kind:'text'})}
      </Grid><h4>Work entering the initiative</h4>
      <p>Describe one pilot intervention. The baseline stays available for comparison. Planned support and readiness evidence create no staffing charge on their own.</p>
      <Grid>{field('change.hours','One-time work (paid hours)')}{field('change.rate','Loaded cost (USD per paid hour)')}
        {field('change.funding','Funding treatment',{wide:true,choices:[['additional','Additional spending'],['funded','Covered by a separate existing allocation']]})}</Grid>
      <label className="iw-check"><input type="checkbox" checked={c.accepted} onChange={e=>store.edit('change.accepted',e.target.checked,{label:'Plan change work'})}/>Include this work in the pilot and rollout on Apply</label>
      <div className="iw-metrics"><Metric label={s.preview?'Work in preview':'Accepted change work'} value={c.accepted?paidHours(c.hours):'No assigned work'}/>
        <Metric label="One-time additional charge" value={money(c.accepted && c.funding==='additional'?product(c.hours,c.rate):0)} note={c.owner}/></div>
    </Group>
    <button className="iw-inline" type="button" onClick={()=>store.open('funding')}>See this work in the funding comparison →</button>
  </>
}
