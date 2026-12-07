import {caseFile} from './field-policy.mjs'
// Blind, synthetic expert labels mark cases needing priority review. Scores are supplied examples.
const heldOut = [
  ['C1',true, .80,.88,.90,.84],['C2',false,.65,.56,.50,.46],['C3',true,.60,.80,.72,.74],
  ['C4',false,.40,.34,.31,.35],['C5',true,.35,.44,.68,.55],['C6',false,.18,.20,.19,.21]
]
const models={
  logit:['Logistic regression',2,'A weighted linear score is an interpretable baseline for stable intake features.'],
  gb:['Gradient-boosted trees',3,'Successive small trees can model nonlinear interactions. Extra flexibility needs later, unseen cases.'],
  xgb:['XGBoost',4,'This gradient-boosting implementation supports regularized trees and categorical splits when the feature type and training format match.'],
  cat:['CatBoost',5,'This boosting implementation can encode categorical values using ordered statistics while training. Validate new categories and leakage across customers.']
}
export function compareMethods(o) {
  const info=[['Decision owner','Billing supervisor sets the credit. The review lead decides whose case needs attention first.'],['Standing','All scores, labels, alerts and drafts here are illustrative. No model is trained or called.']]
  if(o.method in models) {
    const [name,index,fit]=models[o.method],cut=Number(o.threshold)/100,capacity=Number(o.capacity)
    const flagged=heldOut.filter(row=>row[index]>=cut)
    const reviewed=flagged.slice().sort((a,b)=>b[index]-a[index]).slice(0,capacity)
    const missed=heldOut.filter(row=>row[1]&&!reviewed.includes(row)).length
    const falsePositives=reviewed.filter(row=>!row[1]).length
    const average=Math.round(100*heldOut.reduce((s,r)=>s+r[index],0)/heldOut.length)
    return {claim:name+' sends '+reviewed.length+' cases to review this shift. '+missed+' urgent cases remain outside that review.',
      facts:[...info,['What it predicts',fit],['Features at intake','Time since posting and duplicate indicators were available at triage. An eventual refund or later agent note would leak the outcome.'],
        ['Label quality','A second reviewer adjudicated urgency on six later cases. Historical approval would measure a different decision.'],
        ['Threshold and queue',flagged.length+' of 6 meet '+o.threshold+'%. Capacity is '+capacity+' cases per shift. '+(flagged.length-reviewed.length)+' flagged cases wait.'],
        ['Review errors',falsePositives+' nonurgent cases occupy review slots. '+missed+' urgent cases receive no immediate review.'],
        ['Calibration check','Mean score '+average+'% versus '+Math.round(100*heldOut.filter(r=>r[1]).length/heldOut.length)+'% labeled urgent overall. Six cases cannot establish calibration. Compare observed rates within score bands on an independent, larger sample.']],
      tables:[{caption:'Same six synthetic cases in every classifier comparison',columns:['Case','Score','Adjudicated label','This shift'],rows:heldOut.map(r=>[r[0],Math.round(100*r[index])+'%',r[1]?'Urgent':'Routine',reviewed.includes(r)?'Review':flagged.includes(r)?'Wait for capacity':'Below threshold'])}],
      trace:[],next:'Backtest by time and customer group. Compare missed urgent cases, extra review hours and label disagreement against the existing queue.',missed}
  }
  if(o.method === 'isolation' || o.method === 'rcf') {
    const batch=o.method === 'isolation'
    const rows=[['Monday close','Routine billing surge',batch ? .83 : .39],['Tuesday intake','Duplicate submissions',batch ? .77 : .88],['Wednesday intake','Quiet shift',.21]]
    const cut=Number(o.threshold)/100
    return {claim:rows.filter(r=>r[2]>=cut).length+' shifts cross the illustration’s alert threshold. A billing analyst investigates before changing the fee or opening an incident.',
      facts:[...info,['Signal',batch?'Isolation Forest compares observations against a fitted batch. Unusual points tend to be isolated by shorter split paths.':'Random Cut Forest can update a sampled reference as a stream changes. A sudden shift can have a large displacement score.'],
        ['Score scale','These teaching scores use a common 0–1 display for the controls. The algorithms’ native scores and thresholds are different.'],
        ['Competing explanation','Month-end volume, changed instrumentation and duplicate submissions can all move the signal. Inspect the underlying events and a quiet control period.']],
      tables:[{caption:'Illustrative analyst queue',columns:['Shift','Reviewed explanation','Example score','Queue'],rows:rows.map(([t,s,v])=>[t,s,Math.round(v*100)+' / 100',v>=cut?'Investigate':'Monitor'])}],trace:[],
      next:'Compare known incidents and routine surges. Let the operations owner set a threshold the analyst can support.'}
  }
  const missing=o.condition==='missing', late=o.condition==='late'
  const amount=missing?null:caseFile.charge
  const claim=missing?'The posting date is missing. Keep the amount undecided and send the dispute to the billing reviewer.':
    late?'The $12 fee follows the schedule. The request arrived after the 14-day duplicate waiver window.':'The fee is $12. A verified duplicate reported after 8 days qualifies for a supervisor’s credit review.'
  const draft=o.method === 'draft'
  return {claim,facts:[...info,['Case record',missing?'No posting date is available.':late?'Nov 12 duplicate reported on Dec 1 · 19 days elapsed · schedule v3.':'Nov 12 duplicate reported on Nov 20 · 8 days elapsed · schedule v3.'],
    ['Simplest approach','Use the exact, effective-dated schedule and the approved waiver rule. Use a template when a standard explanation is sufficient.'],
    ['Review responsibility',draft?'Check each sentence against the posting and the policy. A generated sentence cannot approve the credit.':'An exact lookup determines the fee. Missing or conflicting inputs go to the policy owner.']],
    tables:[{caption:draft?'Illustrative cited draft for a person to check':'Inputs that determine the ruling',columns:['Item','Evidence'],rows:draft?[
      ['Draft',missing?'Please send the posting date so we can check the fee.':late?'The applicable fee was $12. This request came after the duplicate-waiver window.':'The applicable fee was $12 [schedule v3]. We found the duplicate [posting v7] and requested a credit review [waiver v2].'],
      ['Do not send',missing?'A promised amount has no dated source.':'“Your refund has been sent” requires a separate approval and a saved receipt.']]:
      [['Policy',missing?'Undetermined':'Fee schedule v3 at posting'],['Waiver gate',missing?'Request source':late?'Outside 14 days':'Duplicate verified · inside 14 days'],['Credit authority','Billing supervisor · $12 · A-17 · current version']]}],
    trace:[],next:draft?'Collect corrections and preview the paid reply checking pace before accepting a staffing change.':'Check the rule boundary against independently expected results and ask the policy owner about exceptions.',amount}
}
