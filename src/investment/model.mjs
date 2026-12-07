import {product,quotient,reviews,effectivePace,setupFor} from './contract.mjs'

const formatter=new Intl.NumberFormat('en-US',{maximumFractionDigits:0})
export const number = value => value===null ? 'Open' : formatter.format(value)
export const money = value => value===null ? 'Open' : value>0 && value<1 ? 'Under $1' : '$'+number(value)
export function quantity(value,unit,singular=unit) {
  return value===null ? 'Open' : value>0 && value<1 ? 'Under 1 '+singular : number(value)+' '+(Math.round(value)===1 ? singular : unit)
}
export const paidHours = n=>quantity(n,'paid hours','paid hour')
export function sumKnown(rows) {
  const missing=rows.filter(r=>r.value===null)
  const known=rows.reduce((sum,r)=>sum+(r.value??r.known??0),0)
  return {known,total:missing.length ? null : known,missing:missing.map(r=>r.label),complete:!missing.length}
}
const sum=(...ns)=>ns.includes(null)?null:ns.reduce((a,b)=>a+b,0)
const share=n=>n===null?null:n/100
const row=(id,label,value,basis,edit)=>({id,label,value,basis,edit})
export function workUnits(i) {
  const setup=setupFor(i)
  if(!setup)return {unit:'requests',single:'request',work:'Replies checked',checked:'replies checked',one:'reply checked',incoming:'Incoming requests'}
  return {unit:setup.unit,single:setup.singular,work:setup.work,checked:setup.work.toLowerCase(),one:setup.singular+' checked',incoming:'Incoming '+setup.unit}
}

export function humanWork(work,investment) {
  const {human:h,operating:o,funding:f}=investment
  const demand=reviews(o), effective=effectivePace(h,work)
  const hours=demand===0 ? 0 : quotient(demand,effective)
  const cost=product(hours,work.rate), costPerReview=quotient(work.rate,effective)
  const secondDemand=product(demand,share(h.secondShare)), secondHours=product(secondDemand,h.secondMinutes,1/60)
  const secondCost=product(secondHours,h.secondRate)
  const totalHours=sum(hours,secondHours), totalCost=sum(cost,secondCost)
  const gap=totalHours===null || f.fundedHours===null ? null : Math.max(0,totalHours-f.fundedHours)
  // Include the expected second pass before counting whole cases a team can cover.
  const rework=product(share(h.secondShare),h.secondMinutes,1/60)
  const capacity=f.fundedHours===0 || effective===0?0:quotient(product(f.fundedHours,effective),sum(1,product(rework,effective)))
  const fundedCapacity=capacity===null?null:Math.floor(capacity)
  return {demand,effective,hours,cost,costPerReview,fundedCapacity,minutesPerPaidReview:quotient(60,effective),
    batchCost:product(quotient(totalCost,o.incoming),1000),secondDemand,secondHours,secondCost,totalHours,totalCost,
    blendedCost:quotient(totalCost,demand),gap,
    status:demand===null ? 'Enter the incoming volume and the share checked.' : demand>0 && effective===0 ? 'This work needs capacity. Enter a positive effective pace.' :
    demand>0 && h.basis==='productive' && h.utilization===null ? 'Enter the share of paid time available for checks.' :
    demand>0 && effective===null ? 'Enter a checking pace to estimate paid hours.' : cost===null ? 'Enter the loaded cost per paid hour.' : ''}
}
export function operatingReceipt(work,investment) {
  const o=investment.operating,human=humanWork(work,investment),setup=setupFor(investment),u=workUnits(investment)
  const calls=product(o.incoming,o.cacheShare===null?null:1-share(o.cacheShare))
  const inputBilled=product(calls,o.inputTokens),outputBilled=product(calls,o.outputTokens)
  const input=product(inputBilled,o.inputPrice,1/1e6),output=product(outputBilled,o.outputPrice,1/1e6)
  const model=sum(input,output), lookups=product(calls,share(o.retrievalShare))
  const service=investment.funding.pilot.recurring
  const rows=setup?[
    row('fixed',setup.service,service,'Monthly pilot service','funding.pilot.recurring')
  ]:[
    row('input','Model input',input,quantity(inputBilled,'billed input tokens'),'operating.inputPrice'),
    row('output','Model output',output,quantity(outputBilled,'billed output tokens'),'operating.outputPrice'),
    row('retrieval','Retrieval',product(lookups,o.retrievalPrice,1/1000),quantity(lookups,'lookups on cache misses'),'operating.retrievalPrice'),
    row('fixed','Infrastructure',o.infrastructure,'Fixed monthly service charge','operating.infrastructure')
  ]
  rows.push(
    row('review','First check',human.cost,paidHours(human.hours)+' across '+quantity(human.demand,u.checked,u.one),'human'),
    row('rework','Second check',human.secondCost,paidHours(human.secondHours)+' across '+quantity(human.secondDemand,'second checks','second check'),'human.secondRate')
  )
  const missingInputs=[]
  const missing=(path,label)=>{if (!missingInputs.some(r=>r.path===path)) missingInputs.push({path,label})}
  if(rows.some(r=>r.value===null)) {
    const {human:h}=investment
    if (o.incoming===null) missing('operating.incoming',u.incoming)
    if(setup && service===null)missing('funding.pilot.recurring',setup.service+' service cost')
    if(!setup){
      if (calls===null && o.cacheShare===null) missing('operating.cacheShare','Cache hit share')
      if(input===null) {
        if(o.inputTokens===null) missing('operating.inputTokens','Input tokens per call')
        if(o.inputPrice===null) missing('operating.inputPrice','Input price per million tokens')
      }
      if(output===null) {
        if(o.outputTokens===null) missing('operating.outputTokens','Output tokens per call')
        if(o.outputPrice===null) missing('operating.outputPrice','Output price per million tokens')
      }
      if(rows[2].value===null) {
        if(o.retrievalShare===null) missing('operating.retrievalShare','Retrieval share of model calls')
        if(o.retrievalPrice===null) missing('operating.retrievalPrice','Retrieval price per 1,000 lookups')
      }
      if(o.infrastructure===null) missing('operating.infrastructure','Fixed infrastructure charge')
    }
    if(human.cost===null || human.secondCost===null) {
      if(o.reviewShare===null) missing('operating.reviewShare','Share of '+u.unit+' checked')
      if(human.hours===null && !(human.effective>0)) {
        if(h.basis==='productive' && h.utilization===null) missing('human.utilization','Paid time available for checks')
        if(h.basis==='paid' && h.unit==='perHour') missing(setup?'work.pace':'human','Effective checking pace')
        else if(h.entry===null || h.entry===0) missing('human.entry','Checking pace')
        else if(h.basis==='productive' && h.utilization===0) missing('human.utilization','Paid time available for checks')
      }
      if(human.cost===null && work.rate===null) missing(setup?'work.rate':'human','Loaded hourly cost')
      if(human.secondCost===null) for(const [name,label] of [['secondShare','Second check share'],['secondMinutes','Minutes per second check'],['secondRate','Second reviewer rate']])
        if(h[name]===null) missing('human.'+name,label)
    }
  }
  let prompt=''
  if(setup){
    const pilot=investment.funding
    prompt=human.fundedCapacity===null?'Enter available hours and time per check to see funded capacity.':
      'Funded capacity · '+quantity(human.fundedCapacity,u.unit,u.single)+' per month within '+paidHours(pilot.fundedHours)+'.'
  }
  else if (model>0 && human.totalCost!==null && o.reviewMultiple!==null && human.totalCost>model*o.reviewMultiple)
    prompt='Reply checking costs exceed '+number(o.reviewMultiple)+' times model use. Which incoming cases need a person?'
  else if(model===0) prompt='Model use costs $0 under these assumptions. Checking replies requires '+paidHours(human.totalHours)+' a month.'
  else if(model===null) prompt='Model pricing is open. The known charges and reply checking hours remain available.'
  return {...sumKnown(rows),human,model,calls,inputBilled,outputBilled,lookups,rows,missingInputs,prompt}
}
export const choices={
  pilot:{label:'Measure and pilot',detail:'Stage the change with one service and rehearse recovery before expansion.'},
  process:{label:'Change the maintenance process',detail:'Assign manual owners and agree a maintenance window. Track exceptions.'},
  program:{label:'Fund the patching program',detail:'Fund automation with an escalation owner, staged rollout and a recovery checkpoint.'}
}
export function bridge(r) {
  const hasRange=r.incidentBasis!=='coverage' && !!r.incidentSource.trim()
  const net=days=>{const gross=product(days,r.lossPerDay); return gross===null || r.annualProgram===null ? null : gross-r.annualProgram}
  return {coverage:product(quotient(r.covered,r.eligible),100),breakEvenDays:quotient(r.annualProgram,r.lossPerDay),
    lowDays:hasRange?r.avoidedLow:null,highDays:hasRange?r.avoidedHigh:null,
    lowNet:hasRange?net(r.avoidedLow):null,highNet:hasRange?net(r.avoidedHigh):null,
    lowGross:hasRange?product(r.avoidedLow,r.lossPerDay):null,highGross:hasRange?product(r.avoidedHigh,r.lossPerDay):null,
    exposureStanding:hasRange?(r.incidentBasis==='records'?'Modeled from supplied incident evidence':'Illustrative sensitivity'):'Open • incident history needed',
    decision:choices[r.choice],owner:r.owner,observation:r.observation}
}
export const netReading = n=>n===null?'Open':n===0?'Break-even':money(Math.abs(n))+' net annual '+(n>0?'benefit':'cost')
export function changeReading(a,b,unit='hours') {
  if (a===null || b===null) return 'Comparison open'
  const d=b-a, magnitude=Math.abs(d)
  if (Math.round(a)===Math.round(b)) return unit==='hours'?'About the same paid hours':'About the same monthly cost'
  return unit==='hours' ? number(magnitude)+(d>0?' more':' fewer')+' paid '+(Math.round(magnitude)===1?'hour':'hours')+' a month' :
    money(magnitude)+(d>0?' more':' less')+' a month'
}
