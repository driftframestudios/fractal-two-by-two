import {activities} from './activities.mjs'
import {methods,comparePeriods} from './methods.mjs'
import {technology} from './technology.mjs'
import {fieldSources} from './field-sources.mjs'
import {retrieve,accessCheck,resumeMemory} from './field-policy.mjs'
import {runBurst} from './field-load.mjs'
import {compareMethods} from './field-methods.mjs'
import {runWorkflow,runBenchmark,assessRelease} from './field-runs.mjs'

const control=(id,label,options,when)=>({id,label,options:options.map(v=>Array.isArray(v)?v:[v,v]),when})
const grant=control('grant','Current reader',[['North','North billing desk'],['South','South billing desk'],['revoked','North access revoked']])
const approach=control('method','Part of the task',[
  ['rule','Apply the fee schedule'],['logit','Logistic regression'],['gb','Gradient-boosted trees'],['xgb','XGBoost'],['cat','CatBoost'],
  ['isolation','Isolation Forest · batch'],['rcf','Random Cut Forest · stream'],['draft','Check a cited draft']])
const scoreVisible=o=>!['rule','draft'].includes(o.method)
const budget=control('budget','Tool-call budget',[['6','6 calls'],['3','3 calls']])
const behavior=control('behavior','Service behavior',[['false-save','Claims an unsuccessful save'],['clean','Saves the approved credit'],['lost','Loses the reply after saving']])
const lookupMode=control('mode','How to find support',[['rank','Rank passages'],['lookup','Look up the exact policy'],['chain','Follow all three evidence steps']])
const field=(id,title,summary,owner,assumptions,controls,run,sources,technical)=>({id,title,summary,owner,assumptions,controls,run,sources,technical})
const sourceList=o=>[...(o.method==='cat'?['cat','classifier']:o.method==='xgb'?['boost','classifier']:o.method==='rcf'?['rcf','forest']:o.method==='isolation'?['forest','rcf']:['classifier','gallery']),'gallery'].filter((x,i,a)=>a.indexOf(x)===i)
export const fieldCases={
  methods:field('methods','Who decides the fee?','A schedule sets the charge. A prediction can change the order of work. A person checks the proposed explanation.','Billing supervisor',
    'One synthetic North-desk dispute. Six illustrative labeled cases are held out for triage. A score never grants a credit.',[
      approach,control('condition','Case evidence',[['verified','Verified duplicate within 14 days'],['late','Request after 19 days'],['missing','Posting date missing']],o=>!scoreVisible(o)),
      control('threshold','Queue threshold',[['50','50%'],['70','70%']],scoreVisible),
      control('capacity','Places this shift',[['2','2 cases'],['4','4 cases']],o=>['logit','gb','xgb','cat'].includes(o.method))],
    compareMethods,sourceList,'Compare an effective-dated rule, learned triage scores, anomaly signals and a cited draft on the same fee dispute.'),
  sources:field('sources','What would justify the credit?','Find the passages that explain the fee and the conditions for a credit.','Policy owner',
    'A-17 was charged on November 12. Evaluate against three independently labeled pieces of evidence. Both search scopes start inside the reader’s grant.',[
      lookupMode,grant,control('scope','Search scope',[['all','All permitted categories'],['policy','Only policies']],o=>o.mode==='rank'),
      control('k','Maximum passages',[['2','Top 2'],['4','Top 4']],o=>o.mode==='rank'),
      control('source','Waiver standard',[['present','Available'],['missing','Missing from source']])],
    retrieve,()=>['rrf','ocr','ocrSource','media','ffmpeg','ocrQuality'],'Distinguish precision at a cutoff, recall across known relevant records and support for the claim. The local ranking uses fixture priorities. Production search needs a measured workload.'),
  access:field('access','What does this permission cover?','Change the reader or the proposed credit and see which information can still be returned.','Billing supervisor and data owner',
    'North and South share policy. Each desk can read only its own account. The approval covers one $12 credit on version 7 of A-17 and expires on November 21.',[
      grant,control('path','Requested operation',[['exact','Read an exact record'],['rank','Rank permitted records'],['cache','Reuse a completed answer'],['episode','Recall a prior case'],['write','Post the credit']]),
      control('approval','Approval state',[['approved','Signed for $12 at v7'],['changed','Account advanced to v8'],['amount','Amount changed to $24'],['expired','At the expiry cutoff'],['absent','No approval']],o=>o.path==='write')],
    accessCheck,()=>['tenure','mcp','scoped','migrationCode'],'Recheck access on the record, retrieval, cache, episode and write paths. Read authority, approved action, resource version and reversibility each have different evidence.'),
  memory:field('memory','Resume an earlier dispute','Reopen the case after the policy or the customer’s preference changes.','Case worker and policy owner',
    'The case was opened on November 8. The fee schedule changed November 10. Private case evidence expires at the start of November 21.',[
      control('clock','Case time',[['now','Nov 20 · reopen'],['then','Nov 8 · original'],['expired','Nov 22 · retention elapsed']]),grant,
      control('preference','Customer preference',[['original','Keep original preference'],['corrected','Apply the customer’s correction']])],
    resumeMemory,()=>['memory','context','interrupts','ingress'],'A working checkpoint, episodic example, semantic fact and procedural instruction each carry an owner, scope, version, expiry and correction route.'),
  burst:field('burst','Which callers can share work?','Trace each caller from admission through its first output and end.','Service owner',
    'Seven scoped reads use a virtual clock. Five arrive in a burst by default. The limits and deadline are proposed settings for this workload.',[
      control('reuse','Reuse strategy',[['flight','Join matching work in progress'],['cache','Reuse a completed answer'],['prefix','Reuse model prefix processing'],['none','Start independent work']]),
      control('traffic','Arrival pattern',[['burst','Five arrivals in 5 ms'],['spaced','Space arrivals 70 ms apart']]),
      control('interrupt','Interruption',[['none','No interruption'],['cancel','Cancel the second waiter'],['deadline','Shorten the fourth caller’s deadline']])],
    runBurst,()=>['inflight','prefix','cache','pending','telemetry'],'Compare in-flight sharing, stored answers and model-prefix reuse. Record the queue delay, first output and completion separately, with an access scope and effective source version.'),
  workflow:field('workflow','Who chooses the next action?','Follow one credit proposal through source checks, a signed change and a receipt.','Billing supervisor',
    'Two source checks precede a credit. The local harness runs scripted transitions with a 120 ms virtual deadline. One unit pays for one tool call.',[
      control('pattern','Control pattern',[['react','ReAct · choose from the last observation'],['sequence','Application-defined sequence'],['route','Route to billing'],['parallel','Check sources in parallel'],['hierarchy','Delegate and reconcile']]),
      control('fault','What happens',[['lost','Write succeeds but the reply is lost'],['moved','The first policy lookup moved'],['timeout','Posting check times out'],['revoked','Account access revoked'],['none','No interruption']]),
      control('approval','Supervisor’s decision',[['signed','Approve the $12 credit at v7'],['waiting','Wait for approval']]),budget],
    runWorkflow,()=>['react','reactTool','patterns','mcp','a2a','migrationCode'],'Compare a fixed sequence, routing, parallel branches, hierarchical delegation and a bounded ReAct-style loop. The last observation can select a different lookup. Inspect tool inputs, effective authority, branch deadlines and whether a receipt was actually read.'),
  benchmark:field('benchmark','Did the save actually happen?','Compare the agent’s success message with the resulting account and receipt.','Evaluation lead',
    'Three fixed synthetic tasks and three independent resets per task. The agent and model-rubric responses are scripted. No empirical model score or production estimate is implied.',[
      behavior,control('config','Comparison conditions',[['same','Same tools and grant'],['restricted','Remove the North account grant'],['invalid','One fixture reset fails']]),
      control('order','Rubric judge probe',[['forward','Present draft A first'],['reverse','Reverse the candidate order'],['long','Give the second draft more words']])],
    runBenchmark,()=>['eval','evalCode','judge','attempts','orientation','reception','compare'],'The agent harness supplies capabilities. The evaluation harness resets, executes, traces and scores a fixed task set. Compare saved state, rubric judgments and qualified human review under known conditions.'),
  release:field('release','Is the change ready for a pilot?','Compare the isolated replay, a pilot sample and the ability to restore the previous release.','Release owner',
    'One week of review capacity. The production sample is explicitly illustrative. Reversing a release pointer cannot undo an already posted credit.',[
      behavior,control('first','Who sees the change first?',[['person','A person reviews the initial change'],['checks','A person receives automated results first']]),
      control('coupling','Change dependencies',[['separate','Wording behind its own flag'],['linked','Linked tool and ledger schema']]),
      control('capacity','Reviewer time available',[['2','2 paid hours this week'],['4','4 paid hours this week']]),
      control('sample','Illustrative pilot sample',[['none','No sample yet'],['clean','0 unsupported claims in 20'],['failed','1 unsupported claim in 20']]),
      control('restore','Rollback evidence',[['yes','Rehearse restoration'],['no','No recorded rehearsal']])],
    assessRelease,()=>['stage','pr','stewardship','collaboration','migration','migrationCode','independent','projection'],'Follow a requirement through code, prompt, model and schema review, isolated replay, staged rollout, monitoring and restoration. Keep review order, review capacity and reversibility separate.'),
  workload:field('workload','Where should review time go?','Compare the period with the higher failure rate and the period with more failed tests.','Review lead',
    'Released SECOM semiconductor records from 2008. July covers part of the month. A later period is larger. Workload still depends on minutes per case.',[
      control('lens','Question',[['rate','Which period had the higher observed rate?'],['volume','Which period had more failures to review?']])],
    o=>({claim:o.lens==='rate'?'July had the higher observed failure rate.':'August had the larger failed-test workload.',facts:[],tables:[],trace:[],
      sharedHtml:comparePeriods(o.lens),next:'Decide whether you need to investigate the rate or staff the queue. A staffing estimate also needs paid time per case.'}),
    ()=>['secom','secomRows','independent','projection'],'Keep the failed count, denominator and observation period attached to the same group in each view.')
}

const assignments={
  use:{default:'methods',review:'methods',audit:'methods',lead:'methods'},
  model:{default:'methods',group:'release',reserve:'burst',call:'sources',batch:'burst'},
  data:{default:'sources',brief:'memory',combine:'workflow'},access:{default:'access'},retrieval:{default:'sources'},governance:{default:'access'},
  scale:{default:'burst'},eval:{default:'benchmark',sample:'workload',stage:'release'},delivery:{default:'release',plan:'workflow'}
}
const selection={
  'use.review':{method:'draft'},'use.route':{method:'logit'},'use.spot':{method:'xgb'},'use.rank':{method:'xgb'},
  'data.snapshot':{mode:'lookup'},'data.lookup':{mode:'rank'},'data.combine':{pattern:'parallel'},
  'retrieval.cite':{scope:'policy',k:'2'},'retrieval.filter':{scope:'policy',k:'4'},'retrieval.find':{scope:'all',k:'4'},
  'access.limit':{path:'cache'},'access.approve':{path:'write'},'access.preview':{path:'write',approval:'absent'},
  'governance.scope':{path:'rank'},'governance.isolate':{path:'cache',grant:'South'},
  'scale.share':{reuse:'cache'},'scale.coalesce':{reuse:'flight'},'scale.protect':{reuse:'none',interrupt:'deadline'},
  'delivery.reviewChange':{first:'checks'},'delivery.join':{coupling:'linked'},'delivery.plan':{pattern:'hierarchy'}
}
export function fieldCaseFor(areaId,outcomeId) {
  const map=assignments[areaId]||assignments.use
  return map[outcomeId]||map.default
}
export function fieldDefaults(id,areaId='',outcomeId='') {
  const c=fieldCases[id]
  const base=Object.fromEntries(c.controls.map(v=>[v.id,v.options[0][0]]))
  return {...base,...(fieldCaseFor(areaId,outcomeId)===id?selection[areaId+'.'+outcomeId]:{})}
}
export function fieldSettings(id,values) {
  return Object.fromEntries(fieldCases[id].controls.map(({id:k,options})=>[k,options.some(([v])=>v===values?.[k])?values[k]:options[0][0]]))
}
export function resourcesFor(id,values) {
  return fieldCases[id].sources(values).map(key=>fieldSources[key])
}
// Uses the existing activity, method and implementation records across live and static receivers.
export function fieldContext(areaId,outcomeId,pairId,activityId) {
  const matching={retrieval:'sources',isolate:'access',access:'access',memory:'memory',cache:'burst',share:'burst',flow:'workflow',
    tools:'workflow',release:'release',judge:'release',harness:'release',benchmark:'benchmark',labor:'workload'}
  const id=matching[activityId] || fieldCaseFor(areaId,outcomeId), c=fieldCases[id]
  const key=areaId==='use'&&outcomeId==='trace'?'traceStep':outcomeId
  const examples=(activities[key]||[]).map(([task,term,methodId,context])=>({
    id:[areaId,pairId||areaId,outcomeId,methodId].join('.'),task,term,context,methodId,
    method:methods[methodId],technology:technology[methodId]
  }))
  const index=examples.findIndex(e=>e.methodId===activityId)
  if (index>0) examples.unshift(...examples.splice(index,1))
  const lead=examples[0]
  const actors={rules:'Billing policy owner',draft:'Customer-service reviewer',retrieval:'Policy owner',isolate:'Data owner',access:'Billing supervisor',memory:'Case worker',cache:'Service owner',share:'Service owner',tools:'Service owner',flow:'Workflow owner',release:'Release owner',judge:'Evaluation lead',benchmark:'Evaluation lead',harness:'Evaluation lead',labor:'Review lead',predict:'Triage lead',detect:'Operations analyst',handoff:'Case reviewer',durable:'Service owner',models:'Service owner',baseline:'Decision owner'}
  return {id,title:c.title,summary:c.summary,owner:actors[lead?.methodId]||c.owner,proof:lead?.technology.check||c.assumptions,technical:c.technical,examples,href:'learn.html#field-'+id}
}
export function runFieldCase(id,values) {return fieldCases[id].run(fieldSettings(id,values))}
export function fieldEvidence(id,values,result=runFieldCase(id,values)) {
  const c=fieldCases[id],state=fieldSettings(id,values)
  const conditions=c.controls.filter(k=>!k.when||k.when(state)).map(k=>k.label+' · '+k.options.find(([v])=>v===state[k.id])[1])
  const evidenceRows=(result.tables||[]).map(t=>({caption:t.caption,columns:[...t.columns],rows:t.rows.map(r=>[...r])}))
  return {id:'field-'+id,title:c.title,claim:result.claim,owner:c.owner,assumptions:c.assumptions,conditions,
    evidenceUrl:'learn.html#field-'+id,sourceUrl:resourcesFor(id,state)[0].url,standing:id==='workload'?'Released SECOM period totals':'Local synthetic replay',
    facts:result.facts.map(row=>[...row]),tables:evidenceRows,trace:[...result.trace],next:result.next,
    ...(result.sharedHtml?{sharedReading:result.sharedHtml.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}: {})}
}
const esc=x=>String(x).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const list=(rows,tag='ul')=>'<'+tag+'>'+rows.map(v=>'<li>'+v+'</li>').join('')+'</'+tag+'>'
const resourceLink=r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a>'
const projections={
  methods:[['logit',{method:'logit'}],['draft',{method:'draft'}]],sources:[['filtered',{scope:'policy'}],['synthesis',{mode:'chain'}]],
  access:[['revoked',{path:'cache',grant:'revoked'}],['changed amount',{path:'write',approval:'amount'}]],memory:[['corrected preference',{preference:'corrected'}],['revoked access',{grant:'revoked'}]],
  burst:[['separate scope',{reuse:'cache',traffic:'spaced'}],['canceled waiter',{interrupt:'cancel'}]],workflow:[['moved source',{fault:'moved'}],['missing approval',{approval:'waiting'}]],
  benchmark:[['lost response',{behavior:'lost'}],['changed grant',{config:'restricted'}]],release:[['clean replay',{behavior:'clean'}],['pilot failure',{behavior:'clean',sample:'failed'}]],workload:[['workload',{lens:'volume'}]]
}
export function staticFieldReading(depth='learning') {
  const technical=depth==='technical'||depth==='developer'
  return Object.values(fieldCases).map(c=>{
    const state=fieldDefaults(c.id),r=runFieldCase(c.id,state)
    const details='<dl>'+r.facts.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>'
    const tables=r.tables.map(t=>'<div class="field-table"><table><caption>'+esc(t.caption)+'</caption><thead><tr>'+t.columns.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td>'+esc(v)+'</td>':'<th scope="row">'+esc(v)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>').join('')
    const changes=projections[c.id].map(([name,opts])=>'<strong>'+esc(name)+'</strong> · '+esc(runFieldCase(c.id,{...state,...opts}).claim))
    const ref=resourcesFor(c.id,state)
    return '<section id="field-'+c.id+'"><h3>'+esc(c.title)+'</h3><p>'+esc(c.summary)+'</p><p><strong>'+esc(r.claim)+'</strong></p><p>'+esc(c.assumptions)+'</p>'+(r.sharedHtml||'')+
      '<p>Decision owner · '+esc(c.owner)+'</p><details'+(technical?' open':'')+'><summary>Inspect the evidence and alternatives</summary><p>'+esc(c.technical)+'</p>'+details+tables+
      (r.trace.length?'<details><summary>Read the tool trace</summary>'+list(r.trace.map(esc),'ol')+'</details>':'')+'<h4>Change one condition</h4>'+list(changes)+'<p>'+esc(r.next)+'</p></details><h4>Tools and further reading</h4>'+
      list(ref.map(s=>resourceLink(s)+' · '+esc(s.use)))+'</section>'
  }).join('\n')
}
