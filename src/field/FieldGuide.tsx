import {useId, useMemo, useState} from 'react'
import {
  fieldCases, fieldContext, fieldDefaults, fieldEvidence, resourcesFor, runFieldCase,
  type FieldEvidence, type FieldTable, type FieldValues
} from '../../study/field-guide.mjs'
import './field.css'
export type {FieldEvidence} from '../../study/field-guide.mjs'
export interface FieldGuideProps {
  activityId?:string
  areaId:string
  outcomeId?:string
  pairId?:string
  audience?:string
  initialCase?:string
  routedCase?:string;onCaseChange?:(id:string)=>void
  onPreviewReview?:(reviewsPerPaidHour:number)=>void
  onEvidence?:(evidence:FieldEvidence)=>void
}
function EvidenceTable({table}:{table:FieldTable}) {
  return <div className="field-table" tabIndex={0} role="region" aria-label={table.caption}><table>
    <caption>{table.caption}</caption><thead><tr>{table.columns.map(col=><th scope="col" key={col}>{col}</th>)}</tr></thead>
    <tbody>{table.rows.map((row,i)=><tr key={i}>{row.map((value,col)=>col===0?<th scope="row" key={col}>{value}</th>:<td key={col}>{value}</td>)}</tr>)}</tbody>
  </table></div>
}
const formatElapsed=(ms:number)=>ms<1?'under 1 ms':Math.round(ms)+' ms'
export function FieldGuide({areaId,outcomeId='',pairId='',activityId,audience='business',initialCase,routedCase,onCaseChange,onPreviewReview,onEvidence}:FieldGuideProps) {
  const uid=useId()
  const origin=JSON.stringify([areaId,pairId,outcomeId,initialCase])
  const [choices,choose]=useState<Record<string,string>>({})
  const [drafts,edit]=useState<Record<string,FieldValues>>({})
  const [receipt,setReceipt]=useState<{stamp:string;text:string}|null>(null)
  const [timing,time]=useState<{stamp:string;ms:number}|null>(null)
  const context=fieldContext(areaId,outcomeId,pairId,activityId)
  const id=(routedCase && Object.hasOwn(fieldCases,routedCase)?routedCase:undefined) || (!onCaseChange && choices[origin]) || (initialCase && Object.hasOwn(fieldCases,initialCase)?initialCase:context.id)
  const item=fieldCases[id]!
  const key=origin+'|'+id
  const values=useMemo(()=>({...fieldDefaults(id,areaId,outcomeId),...drafts[key]}),[id,areaId,outcomeId,drafts,key])
  const result=useMemo(()=>runFieldCase(id,values),[id,values])
  const stamp=JSON.stringify([key,values])
  const resources=resourcesFor(id,values)
  const technical=audience==='engineering'
  const example=context.examples[0]
  return <section className="field-guide" aria-labelledby={uid+'heading'} data-field-case={id}>
    <div className="field-eyebrow">{id==='workload'?'Released data':'Synthetic worked example'}</div>
    <h3 id={uid+'heading'}>{item.title}</h3>
    <p>{technical?item.technical:item.summary}</p>
    <label className="field-topic">Explore a task<select value={id} onChange={e=>{const id=e.currentTarget.value;if(onCaseChange)onCaseChange(id);else choose({...choices,[origin]:id})}}>
      {Object.values(fieldCases).map(v=><option value={v.id} key={v.id}>{v.title}</option>)}
    </select></label>
    <fieldset className="field-inputs"><legend>Change the example</legend>
      {item.controls.filter(v=>!v.when||v.when(values)).map(v=><label key={v.id}>{v.label}
        <select value={values[v.id]} onChange={e=>edit({...drafts,[key]:{...values,[v.id]:e.currentTarget.value}})}>
          {v.options.map(([value,name])=><option value={value} key={value}>{name}</option>)}
        </select>
      </label>)}
    </fieldset>
    <div className="field-finding"><span className="field-eyebrow">What follows</span>
      <p className="field-claim" aria-live="polite" aria-atomic="true">{result.claim}</p>
      <p>Decision owner · <strong>{item.owner}</strong></p>
    </div>
    <p>{result.next}</p>
    {result.sharedHtml && <div className="field-workload" dangerouslySetInnerHTML={{__html:result.sharedHtml}}/>}
    <details className="field-evidence" key={key+'evidence'}><summary>Inspect the evidence</summary>
      <p>{item.assumptions}</p>
      <dl>{result.facts.map(([heading,body])=><div key={heading}><dt>{heading}</dt><dd>{body}</dd></div>)}</dl>
      {result.tables.map(t=><EvidenceTable key={t.caption} table={t}/>)}
      {result.trace.length>0 && <details className="field-trace"><summary>Follow the tool trace</summary>
        <ol>{result.trace.map((step,i)=><li key={i}>{step}</li>)}</ol>
      </details>}
      {id==='sources' && <div><button type="button" onClick={()=>{
        const start=performance.now();runFieldCase(id,values);time({stamp,ms:performance.now()-start})
      }}>Time this local lookup</button><p aria-live="polite">{timing?.stamp===stamp?'Measured on this device · '+formatElapsed(timing.ms)+'. Only the in-memory lookup and its evidence projection ran.':'Service latency is unmeasured.'}</p></div>}
    </details>
    {example && <details className="field-method"><summary>How the selected cube activity works</summary>
      <h4>{example.task} · {example.term}</h4><p>{example.context}</p>
      <p><strong>{example.method.name}</strong> · {example.method.fit}</p>
      <p>{example.method.alternative}</p><p>{example.method.proof}</p><p>{context.owner} can check the result. {context.proof}</p>
      <a href={example.technology.url} target="_blank" rel="noopener noreferrer">{example.technology.source}</a>
    </details>}
    {resources[0] && <p className="field-related">Related tool or reading · <a href={resources[0].url} target="_blank" rel="noopener noreferrer">{resources[0].title}</a></p>}
    <details className="field-refs"><summary>Tools, skills and primary sources</summary>
      <ul>{resources.map(r=><li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a><p>{r.use} <small>{r.standing}.</small></p></li>)}</ul>
    </details>
    {(onEvidence||onPreviewReview) && <div className="field-actions">
      {onEvidence && <button type="button" onClick={()=>{onEvidence(fieldEvidence(id,values,result));setReceipt({stamp,text:'This finding, its conditions and its evidence were selected for the report.'})}}>Use this finding in the report</button>}
      {onPreviewReview && ['methods','release','workload'].includes(id) && <button type="button" onClick={()=>{onPreviewReview(16);setReceipt({stamp,text:'Preview requested at 16 replies checked per paid hour. The accepted estimate stays unchanged until you apply it.'})}}>Preview 16 replies checked per paid hour</button>}
      <span role="status">{receipt?.stamp===stamp?receipt.text:''}</span>
    </div>}
    <a className="field-permalink" href={'./learn.html#field-'+id} target="_blank" rel="noopener noreferrer">Read this example in the learning guide</a>
  </section>
}
export default FieldGuide
