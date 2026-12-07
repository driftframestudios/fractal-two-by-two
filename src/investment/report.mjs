import {areas,comparisons} from '../../study/copy.mjs'
import {topicNames,isTopic} from '../../study/field-location.mjs'
import {site} from '../../study/identity.mjs'
import {setupFor} from './contract.mjs'
import {operatingReceipt,changeReading,money,number,paidHours,quantity,netReading,workUnits} from './model.mjs'
import {lenses,stages,financing} from './funding.mjs'
import {example,presets} from './proposals.mjs'
import {methods,periods} from '../../study/methods.mjs'

export const formats={briefing:'Briefing',evidence:'Evidence review',report:'Report'}
export const sectionNames={decision:'Decision and owner',work:'Operating estimate',evidence:'Evidence and exposure',funding:'Initiative funding'}
const sourceHref=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
const present=v=>v===null||v===undefined||v===''?'Open':String(v)
const allFrozen=v=>{if(v && typeof v==='object' && !Object.isFrozen(v)){Object.values(v).forEach(allFrozen);Object.freeze(v)}return v}
const standing=(total,known)=>total===null?money(known)+' known · partial':money(total)
function referenceWork(s) {
  const e=example(s.investment.example)
  const op={...s.investment.operating},i={...e.investment,operating:op}
  return operatingReceipt({...e.work,rate:s.work.rate},i)
}
export function captureReport(s,at=new Date().toISOString()) {
  const {context:c,investment:i,work:w,receipt:r,risk}=s
  const setup=setupFor(i),u=workUnits(i),pilot=s.funding.pilot,baseline=s.funding.baseline
  const h=r.human,b=setup?{hours:baseline.hours,cost:baseline.monthlyWorkValue}:referenceWork(s).human,riskInputs=i.risk,change=i.change
  const topic=setup && c.setup?.example===setup.id && isTopic(c.setup.topic)?c.setup.topic:null
  const reading=topic?{label:setup.name+' · '+topicNames[topic],href:'/learn.html#field-'+setup.id+'-'+topic}:null
  const origin=setup?'with '+setup.variants[0].name:'at the opening pace'
  const which=setup?setup.name:i.lastProposal?presets[i.lastProposal]?.label??i.lastProposal:presets[i.example]?.label??i.example
  const condition=present(c.conditions),outcome=present(c.outcome)
  const row=(id,setting,value,reference,status='Modeled')=>({id,setting,value:present(value),reference:present(reference),standing:status,conditions:condition,outcome})
  const axis=(a,j)=>row('axis-'+j,j===0?'Columns · left to right':'Rows · top to bottom',a.label,(a.endpoints??[]).join(' → '),'Accepted')
  const operating=i.operating,task=i.human, lens=lenses[s.lens]??lenses[i.lens]
  const evidenceStanding=riskInputs.coverageStanding==='observed'?'Supplied observation':'Illustrative observation'
  const firstRows=[
    row('selection','Selected outcome',outcome,condition,'Accepted'),row('path','Active path',(c.path??[]).join(' → ')||'No nested path',condition,'Accepted'),
    ...(c.axes??[]).map(axis),row('rule','Decision rule',c.ruleStatus||'No rule applied',outcome,'Accepted'),
    row('audience','Audience',c.persona,'Both audiences use this revision.','Reading'),
    row('lens','Interpretive lens',lens.label,(s.lens===i.lens?'Accepted lens':'Viewing this lens')+' · '+s.lens,'Reading'),
    row('preset',setup?'Engineering scenario':'Accepted example or proposal',which,setup?setup.q:i.lastProposal||i.example,'Accepted'),
    ...(setup?[
      row('choice',setup.policy,setup.choice.name,setup.choice.step.why,'Accepted'),
      ...(reading?[row('topic','Engineering topic',topicNames[topic],reading.label,'Accepted')]:[]),
      ...[...setup.steps,setup.choice.step].map(({pair,outcome,why},index)=>{
        const view=comparisons[pair]??areas[pair]
        const selected=c.setupSelections?c.setupSelections[pair]:outcome
        const edited=selected!==outcome
        return row('turn-'+index,'Turn '+(index+1)+' · '+view.label,view.choices[selected]?.[0]??'Open choice',
          edited?'Started with '+view.choices[outcome][0]+'. '+why:why,edited?'Edited choice':'Setup')
      })
    ]:[row('choice','Next decision',risk.decision.label,risk.decision.detail,'Accepted')]),
    row('owner','Decision owner',setup?.owner??riskInputs.owner,riskInputs.checkpoint,'Accepted')]
  const workRows=[
    row('review-time',setup?'Monthly checking time':'Monthly time checking replies',paidHours(h.totalHours),paidHours(b.hours)+' '+origin+' · '+changeReading(b.hours,h.totalHours),'Estimate'),
    row('review-cost',setup?'Checking labor':'Monthly reply checking labor',money(h.totalCost)+' per month',money(b.cost)+' '+origin+' · '+changeReading(b.cost,h.totalCost,'money'),'Estimate'),
    row('operating-total','Known operating total',standing(r.total,r.known)+' per month',r.complete?'All eligible components priced':'Open charges · '+r.missing.join(', '),r.complete?'Estimate':'Partial'),
    row('requests',u.incoming,quantity(operating.incoming,u.unit+' per month',u.single+' per month'),operating.period,'Input'),
    row('share',u.work+' per month',quantity(h.demand,u.checked+' per month',u.one+' per month'),
      operating.reviewShare===null?'Share open':number(operating.reviewShare)+'% of incoming '+u.unit+(setup?'':', including cache hits'),'Input'),
    row('basis','Effective pace',quantity(h.effective,u.checked+' per paid hour',u.one+' per paid hour'),task.basis==='productive'?'Productive sample · '+number(task.utilization)+'% of paid time for checks':'Measured or estimated directly per paid hour',task.standing==='sample'?'Supplied sample':'Estimate'),
    row('task','Timed task',task.task,task.source,task.standing==='sample'?'Supplied sample':'Estimate'),
    row('rate','Loaded hourly cost',money(w.rate)+' per paid hour','USD · '+operating.period,'Input'),
    row('price','First-check unit cost',money(h.costPerReview)+' per '+u.one,money(h.batchCost)+' per 1,000 incoming '+u.unit,'Estimate'),
    ...(setup?[row('funded-capacity','Monthly capacity',quantity(h.fundedCapacity,u.unit,u.single),paidHours(i.funding.fundedHours)+' available including repeat checks','Estimate')]:
      [row('cache','Cache coverage',number(operating.cacheShare)+'%',quantity(r.calls,'billed model calls per month'),'Input')]),
    row('second','Second check',paidHours(h.secondHours)+' a month',quantity(h.secondDemand,'second checks')+' · '+money(h.secondCost)+' per month','Estimate'),
    ...r.rows.filter(x=>!['review','rework'].includes(x.id)).map(x=>row('charge-'+x.id,x.label,money(x.value)+' per month',x.basis,x.value===null?'Open':'Estimate')),
    ...r.missingInputs.map(x=>row('missing-'+x.path,'Needed input',x.label,'Open the operating receipt to complete this input.','Open'))]
  if(h.status)workRows.push(row('capacity','Checking capacity',h.status,quantity(h.demand,u.checked),'Open'))
  const evidenceRows=setup?[
    row('checkpoint','Pilot checkpoint',riskInputs.checkpoint,setup.owner,'Open question'),
    row('comparison','Original policy',setup.variants[0].name,setup.a.share+'% checked at '+setup.a.pace+' per paid hour · same incoming volume and hourly cost','Example'),
    row('support','Support for the change',change.support,change.people+' · '+change.process,'Planned'),
    row('readiness','Observed readiness',change.readiness,change.checkpoint,change.readiness?'Supplied observation':'Open'),
    ...(c.exampleFigures?[row('origin','Budget source','Example assumptions','The shared decision opened with example figures.','Example')]:[])
  ]:[
    row('observation','Patch observation',riskInputs.observation,riskInputs.source+' · '+riskInputs.window,evidenceStanding),
    row('scope','Inspected hosts',number(riskInputs.covered)+' of '+number(riskInputs.eligible),riskInputs.scope,evidenceStanding),
    row('break-even','Annual break-even',quantity(risk.breakEvenDays,'avoided outage days','avoided outage day'),money(riskInputs.annualProgram)+' per year at '+money(riskInputs.lossPerDay)+' per outage day','Conditional estimate'),
    row('net','Net annual range',risk.lowNet===null && risk.highNet===null?'Open':netReading(risk.lowNet)+' to '+netReading(risk.highNet),risk.exposureStanding,risk.lowNet===null||risk.highNet===null?'Open':'Conditional estimate'),
    row('causal','Evidence for avoided days',riskInputs.incidentBasis==='coverage'?'Incident history needed':riskInputs.incidentSource,'Coverage alone leaves avoided outages open.',riskInputs.incidentBasis==='coverage'?'Open':'Supplied assumption'),
    row('dependency','Rollout dependency',riskInputs.dependency,riskInputs.checkpoint,'Supplied'),
    row('support','Planned support',change.support,change.people+' · '+change.process,'Planned'),
    row('readiness','Observed readiness',change.readiness,'Review checkpoint · '+change.checkpoint,/^No readiness|^$/.test(change.readiness)?'Open':'Supplied observation'),
    ...periods.map((t,j)=>row('period-'+j,t.name+' · failed tests',number(t.failed)+' of '+number(t.tested)+' ('+number(100*t.failed/t.tested)+'%)',methods.workload.reference+(j===0?' · partial month':' · full month'),'Published dataset'))]
  const plan=c.engineeringPlan??null
  if(plan) {
    const scoped=(id,label,value,reference)=>({...row('field-'+id,label,value,reference,plan.standing),conditions:plan.title,planId:plan.id})
    evidenceRows.unshift(scoped('question',plan.title,plan.question,plan.standing),
      scoped('owner','Plan owner',plan.owner,plan.action),
      scoped('context','Scenario',plan.context,plan.title),
      ...plan.steps.map(([name,value],n)=>scoped('step-'+n,name,value,plan.title)),
      scoped('tools','Example tools',plan.tools,plan.title))
  }
  const fundingRows=[
    ...Object.entries(s.funding).map(([id,plan])=>row('branch-'+id,stages[id]+' additional investment',standing(plan.total,plan.known),quantity(plan.months,'months','month')+' · '+(plan.owner||'Owner open')+(plan.complete?'':' · Open '+plan.missing.join(', ')),plan.complete?'Estimate':'Partial')),
    ...(setup?[
      row('covered','Already funded labor',money(pilot.monthlyFundedValue)+' per month','Covered checks stay in operating cost and add no new staffing charge.','Estimate'),
      row('setup','Pilot implementation',money(i.funding.pilot.setup),'One time','Input'),
      row('training','Pilot training',money(i.funding.pilot.training),'One time','Input'),
      row('service',setup.service,money(i.funding.pilot.recurring)+' per month','Same monthly service as the operating receipt.','Input'),
      row('reserve','Pilot reserve',money(i.funding.pilot.reserve),'Held separately across the funding period','Input')
    ]:[]),
    row('gap','Pilot capacity gap',paidHours(s.funding.pilot.gap)+' per month',paidHours(s.funding.pilot.hours)+' required · '+paidHours(i.funding.fundedHours)+' funded','Estimate'),
    row('staffing','Additional pilot staffing',money(s.funding.pilot.extra)+' per month','Required value remains in the operating receipt.','Estimate'),
    row('change','Change work',change.accepted?paidHours(change.hours)+' · '+money(change.rate)+' per paid hour':'No work accepted',change.accepted?(change.funding==='funded'?'Covered by a separate existing allocation':'Additional spending')+' · '+change.owner:'Support and readiness carry no charge.','Accepted'),
    row('measure','Outcome measure',change.measure,change.checkpoint,'Planned')]
  const f=financing(i.funding,s.funding.pilot.total)
  if(f)fundingRows.push(row('financing','Pilot borrowing cost',money(f.interest),money(f.payment)+' per month over '+quantity(f.term,'months','month')+' · financed principal '+money(f.principal),'Conditional estimate'))
  const matrix=(c.matrixRows??[]).map(m=>({...m,conditions:[m.row,m.column].join(' · '),area:(c.path??[]).at(-1)??''}))
  return allFrozen(structuredClone({kind:'adjustable-decision-report',version:2,revision:s.revision,capturedAt:at,
    title:setup?setup.name+' · '+setup.choice.name:outcome==='Open'?'Scenario summary':outcome,headline:changeReading(b.hours,h.totalHours),
    ...(reading?{reading}:{}),
    context:c,sections:{decision:firstRows,work:workRows,evidence:evidenceRows,funding:fundingRows},matrix,
    comparison:{baseline:{hours:b.hours,cost:b.cost},accepted:{hours:h.totalHours,cost:h.totalCost},
      basis:setup?'Baseline · '+setup.variants[0].name+' at the same incoming volume and hourly cost':'Opening pace on the same current workload and loaded rate'},
    engineeringPlan:plan,
    evidence:setup?{checkpoint:riskInputs.checkpoint,owner:setup.owner}:{source:methods.workload.reference,url:methods.workload.url,periods,limitation:'July covers part of the month.'},
    interpretation:{activeLens:s.lens,acceptedLens:i.lens,proposal:i.lastProposal||null,changeStanding:change.accepted?'accepted':'planned'},
    assumptions:{work:w,investment:i},operatingReceipt:{known:r.known,total:r.total,missing:r.missing},
    sources:[...(setup?[]:[{label:methods.workload.reference,url:methods.workload.url,note:'Failure-rate and workload comparison only.'}]),
      ...(reading?[{label:reading.label,url:new URL(reading.href,site.origin).href,note:'Engineering guide reading'}]:[]),
      ...(plan?.sources??[]).filter(item=>sourceHref(item.url))
      .map(item=>({label:item.title,url:sourceHref(item.url),note:item.use}))]}))
}
const sourceIcon='<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>'
const focusIds={decision:['selection','path','choice','owner','topic','preset'],work:['review-time','review-cost','operating-total','basis','capacity','share','funded-capacity'],evidence:['checkpoint','comparison','origin','scope','break-even','net','causal'],funding:['branch-baseline','branch-pilot','branch-rollout','gap','change','covered','staffing','setup','training','service','reserve']}
export function sectionRows(report,format,section) {
  const rows=report.sections[section]??[]
  return format==='briefing'?rows.filter(r=>(focusIds[section].includes(r.id) || r.id.startsWith('field-') || r.id.startsWith('turn-'))):rows
}
export const summaryRows=r=>['selection','path','axis-0','axis-1','rule','audience','lens','preset','choice','topic','owner','review-time','review-cost','operating-total','scope','net','field-question','field-owner','checkpoint','branch-pilot','gap','covered']
  .map(id=>Object.values(r.sections).flat().find(x=>x.id===id)).filter(Boolean)
const safe=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const htmlTable=(caption,headers,rows)=>'<table><caption>'+safe(caption)+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
export function reportHtml(report,format='report') {
  const head=Object.hasOwn(formats,format)?formats[format]:formats.report
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+safe(head+' · '+report.title)+'</title><style>body{max-width:64rem;margin:auto;padding:1.5rem;font:1rem/1.5 system-ui;color:#17273d}h1,h2,caption{line-height:1.15}table{width:100%;border-collapse:collapse;margin-block:1.3rem 2rem;table-layout:fixed;font-variant-numeric:tabular-nums}caption,th{text-align:left}caption{font-weight:700;padding:.5rem 0}th,td{padding:.5rem .4rem;border-bottom:1px solid #95a0ab;overflow-wrap:anywhere;vertical-align:top}a{color:#184098;overflow-wrap:anywhere}@media print{body{font-size:10pt}thead{display:table-header-group}tr,h2{break-inside:avoid}h2,caption{break-after:avoid}}</style><main><p>'+safe(site.title)+' · Frozen '+safe(head)+'</p><h1>'+safe(report.title)+'</h1><p>Accepted revision '+safe(report.revision)+' · '+safe(report.capturedAt)+'</p><p>'+safe(report.headline)+'</p>'+
    Object.entries(sectionNames).map(([k,title])=>'<section><h2>'+safe(title)+'</h2>'+htmlTable(title,['Setting','Current value','Baseline or evidence','Standing'],sectionRows(report,format,k).map(r=>[r.setting,r.value,r.reference,r.standing]))+'</section>').join('')+
    (report.matrix.length?htmlTable('Selected face · row and column conditions',['Row condition','Column condition','Outcome'],report.matrix.map(m=>[m.row,m.column,m.selected?'Selected · '+m.outcome:m.outcome])):'')+
    '<h2>Sources</h2>'+report.sources.map(src=>'<p><a href="'+safe(src.url)+'">'+safe(src.label)+' '+sourceIcon+'</a> · '+safe(src.note)+'<br>'+safe(src.url)+'</p>').join('')+'</main></html>'
}
