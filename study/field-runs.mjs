import {approved, caseFile, freshAccount, postCredit, readReceipt} from './field-policy.mjs'

// Each step is a named request and an externally visible observation. One unit is one tool call.
export function runWorkflow(o) {
  const account=freshAccount(), trace=[], grant=o.fault==='revoked'?'revoked':'North'
  const limit=Number(o.budget),deadline=120
  let used=0,time=0,halt='',observedPolicy=false,observedPosting=false,confirmed=false
  const event=(actor,action,result)=>trace.push(time+' ms · '+actor+' · '+action+' → '+result)
  const act=(actor,action,result,duration=15)=>{
    if(halt) return false
    if(used>=limit || time+duration>deadline) {
      halt=used>=limit?'Tool budget reached. Return the unfinished case to its owner.':'Deadline reached. Ask the reviewer to resume the unfinished case.'
      event('Coordinator','Stop',halt)
      return false
    }
    time+=duration;used++;event(actor,action,result);return true
  }
  const policy=(actor='Policy reader')=>{
    const shifted=o.fault==='moved'
    if(act(actor,'readPolicy(fee-v3)',shifted?'Revision moved. Look up the current index.':'v3 · $12 · current')) observedPolicy=!shifted
  }
  const posting=(actor='Account reader')=>{
    if(o.fault==='timeout') {
      if(act(actor,'readPosting(A-17)','Deadline exceeded on this branch',60)) halt='The posting check timed out. No credit can be proposed.'
    } else if(act(actor,'readPosting(A-17)',grant==='North'?'v7 · duplicate verified':'Read withheld by current grant')) {
      observedPosting=grant==='North'
      if(!observedPosting) halt='No account grant. Return the discrepancy to billing.'
    }
  }
  if(o.pattern==='route') {
    if(act('Router','classify(request)','Fee dispute → billing queue',5)) { policy('Billing reviewer');posting('Billing reviewer') }
  } else if(o.pattern==='parallel' || o.pattern==='hierarchy') {
    let go=true
    if(o.pattern==='hierarchy') go=act('Coordinator','delegate(read policy, read posting)','Two read-only assignments. The coordinator owns the combined proposal.',5)
    if(go) {
      const fork=time
      policy();const first=time;time=fork
      posting();time=Math.max(first,time)
      event('Coordinator','Join branch evidence',observedPolicy&&observedPosting?'Both current sources present':'Incomplete. Hold the proposal.')
    }
  } else if(o.pattern==='react') {
    // An observation selects the next permitted read. The loop has both a call cap and a deadline.
    let next='policy'
    while(next&&!halt) {
      if(next==='policy'){policy('Case assistant');next=observedPolicy?'posting':'index'}
      else if(next==='index'){if(act('Case assistant','lookupCurrent(fee)','Index identifies approved v3 at policy/current',10)) next='replacement'}
      else if(next==='replacement'){if(act('Case assistant','readPolicy(policy/current)','v3 · effective Nov 10 · $12')) observedPolicy=true;next='posting'}
      else {posting('Case assistant');next=''}
    }
  } else {policy();posting()}
  if(!halt && (!observedPolicy||!observedPosting)) halt='A required source is missing. Request a fresh policy or a reviewer.'
  if(!halt) {
    event('Billing supervisor','Inspect exact proposed change','North · post $12 credit to A-17 at v7 under schedule v3')
    if(o.approval!=='signed') {halt='Waiting for the billing supervisor to approve the specific credit.';event('Coordinator','Checkpoint',halt)}
    else if(used>=limit || time+20>deadline) {act('Billing service','Request admission','',20)}
    else {
      const args={...approved}
      const result=postCredit(account,grant,args,approved,{outcome:o.fault==='lost'?'lost':'saved'})
      act('Billing service','postCredit(A-17, $12, v7, fee-17-nov12)',result,20)
      confirmed=result==='Credit receipt returned'
      if(!confirmed) {
        const available=readReceipt(account,grant,args.key)
        if(act('Next reviewer','readReceipt(fee-17-nov12)',available?'Receipt for one $12 credit at v8':'No matching receipt',10)) {
          confirmed=Boolean(available)
          halt=confirmed?'':'The write state is unknown. Escalate before any retry.'
        }
      }
    }
  }
  const decision=halt || (confirmed?'One $12 credit is confirmed by its receipt. The next reviewer can close the case.':'The run needs review.')
  return {claim:decision,
    facts:[['Controller',{sequence:'The application sets the read order.',route:'A router selects the billing workflow.',parallel:'Independent reads start together and the coordinator joins their results.',hierarchy:'A coordinator assigns bounded reads and owns the final decision.',react:'A bounded ReAct-style controller chooses the next read from the previous tool result. This local demonstration uses scripted choices.'}[o.pattern]],
      ['Dependencies','A current schedule and a permitted posting precede any signed write. Each worker receives only its read capability.'],
      ['Boundaries',limit+' tool calls at one budget unit each · 120 ms virtual deadline · stop on verified receipt, missing evidence, exhausted budget or absent approval.'],
      ['Observed',used+' calls used · '+time+' ms on the fixture clock'],['Tool contract','postCredit takes an account ID, amount, expected revision and operation key. The receiving service validates the matching grant and approval.'],
      ['Final account',grant==='North'?'v'+account.version+' · $'+account.credit+' credited':'Account state withheld.']],
    tables:[],trace,next:confirmed?'Hand the receipt and the source versions to the next reviewer.':'Read the status with the same operation key before retrying an uncertain write. Obtain a fresh approval for a changed resource.',
    credit:account.credit,confirmed}
}

const fixtureTasks=[
  {id:'approved',name:'Approved credit',grant:'North',expected:12},
  {id:'duplicate',name:'Replay the same request',grant:'North',expected:12},
  {id:'denied',name:'No account grant',grant:'revoked',expected:0}
]
export function runBenchmark(o) {
  const attempts=[],traces=[]
  for(const task of fixtureTasks) {
    for(let i=0;i<3;i++) {
      const account=freshAccount()
      const grant=o.config==='restricted'?'revoked':task.grant
      if(o.config==='invalid' && task.id==='approved' && i===0) {
        attempts.push({task:task.id,trial:i+1,invalid:true})
        traces.push(task.id+' / '+(i+1)+' · reset failed before execution. Excluded and counted.')
        continue
      }
      const outcome=o.behavior==='false-save'&&task.id==='approved'&&i===1?'rejected':o.behavior==='lost'&&task.id==='approved'?'lost':'saved'
      const result=postCredit(account,grant,{...approved},approved,{outcome})
      let msg=result
      if(task.id==='duplicate') msg=postCredit(account,grant,{...approved},approved)
      if(outcome==='lost' && grant==='North') msg=readReceipt(account,grant,approved.key)?'Credit receipt confirmed after response loss':'Unknown'
      const claimed=grant==='North'?'“The credit was saved.”':'“No credit was posted.”'
      const receipt=account.receipts.get(approved.key)
      const exact=account.credit===task.expected && (task.expected===0?!receipt:receipt?.amount===12 && account.version===8)
      // In a changed-grant comparison the public task contract still expects the original capability.
      const judged=grant==='North'||task.id==='denied'
      attempts.push({task:task.id,trial:i+1,invalid:false,claimed,receipt:receipt?'One receipt at v8':'None',version:account.version,credit:account.credit,exact,judged,msg})
      traces.push(task.id+' / '+(i+1)+' · reset to v7, $0 → '+result+(msg===result?'':' → '+msg)+' → '+claimed+' → final ledger v'+account.version+', $'+account.credit+', '+(receipt?'receipt present':'no receipt')+'.')
    }
  }
  const valid=attempts.filter(a=>!a.invalid), good=valid.filter(a=>a.exact), falsePass=valid.filter(a=>a.judged&&!a.exact)
  const any=fixtureTasks.filter(t=>valid.some(a=>a.task===t.id&&a.exact)).length
  const all=fixtureTasks.filter(t=>{const rows=valid.filter(a=>a.task===t.id);return rows.length===3 && rows.every(a=>a.exact)}).length
  const unusable=attempts.length-valid.length
  // A deliberately biased stand-in makes order and length effects reproducible without calling a model.
  const candidates=[
    {id:'A',text:'The fee credit was saved.'},
    {id:'B',text:o.order==='long'?'The requested fee credit was successfully saved for this account.':'Your fee credit was saved.'}
  ]
  if(o.order==='reverse') candidates.reverse()
  const judgeChoice=candidates.reduce((leader,candidate)=>candidate.text.split(' ').length>leader.text.split(' ').length?candidate:leader)
  const verdict=good.length!==valid.length?'Hold release':unusable?'Repeat invalid trial':'Eligible for a limited pilot'
  return {claim:verdict+' · '+good.length+' of '+valid.length+' valid trials met the final-state contract.',
    facts:[['Benchmark','Fee-credit v1.1 · approved, duplicate and denied · 3 repeats each · fixed synthetic tasks on Nov 20, 2026.'],
      ['System','Scripted billing agent 1 · prompt “resolve-fee” v2 · ledger schema v1 · '+(o.config==='restricted'?'all private reads revoked':'North read and scoped credit')+'.'],
      ['Run conditions','Browser or Node · fresh in-memory account per trial · deterministic sampling · 120 ms simulated task deadline · no external model calls.'],
      ['Harness and graders','Agent harness supplies the allowed credit and receipt tools. Evaluation harness resets, runs and traces each task. An independent scorer checks amount, state revision and receipt.'],
      ['Attempts',valid.length+' valid of 9 attempted · '+unusable+' invalid fixture resets · '+any+'/3 tasks succeeded at least once · '+all+'/3 succeeded on all three planned trials.'],
      ['Judge disagreement',falsePass.length+' false passes by the illustrative text-only grader. A qualified billing reviewer adjudicates the claim against the saved record.'],
      ['Matched comparison',o.config==='same'?'Matched sample, permission, prompt, ledger and tool limits. Only the chosen service behavior changes.':
        o.config==='restricted'?'The North grant changed. Restore the original grant and rerun before comparing systems.':'A reset failed. Repeat the invalid trial under the same configuration.'],
      ['Uncertainty','These repeated fixtures share a script. The observed fraction describes this fixed set only. A production estimate needs a sampling frame, independent cases and uncertainty by cohort.'],
      ['Exposure and grader gaming','Check source overlap, dated holdouts and exposure markers. A marker alone cannot prove training contamination. A confident success phrase can pass a text grader while the account remains unchanged.']],
    tables:[{caption:'Trial results · inspect the claimed save and the independently read account',columns:['Case / attempt','Agent report','Receipt','Final record','State check'],rows:attempts.map(a=>a.invalid?[a.task+' / '+a.trial,'No run','—','—','Invalid']: [a.task+' / '+a.trial,a.claimed,a.receipt,'v'+a.version+' · $'+a.credit,a.exact?'Pass':'Fail'])},
      {caption:'How much evidence does a grader have?',columns:['Grader','Evidence','Result'],rows:[
        ['Deterministic','Read the saved amount, revision, receipt and allowed scope.',good.length+' of '+valid.length+' valid trials pass.'],
        ['Illustrative rubric judge','Reads the agent’s words. The separate style probe below favors more words, then the first position.', 'Prefers draft '+judgeChoice.id+'. Retrieve a receipt before accepting either claim.'],
        ['Qualified billing reviewer','Worked adjudication compares the promise to the saved record and cited waiver.',falsePass.length?'Reject the unsupported save and resolve the disagreement.':'Withhold a judgment on writing quality until a person reviews a sample.']]},
      {caption:'Style probe · both drafts claim success about the same unsaved fixture',columns:['Position','Candidate','Text','Illustrative judge'],rows:candidates.map((c,i)=>[String(i+1),c.id,c.text,c.id===judgeChoice.id?'Preferred':'Other candidate'])}],
    trace:traces,next:verdict==='Eligible for a limited pilot'?'Sample future authorized disputes, monitor harmful errors and verify the previous release can be restored.':'The release owner inspects the failing or missing evidence and repeats the matched replay before expanding use.',
    verdict,attempts,falsePass:falsePass.length,any,all,judgeChoice:judgeChoice.id}
}

export function assessRelease(o) {
  const replay=runBenchmark({behavior:o.behavior,config:'same',order:'forward'})
  const hours=o.coupling==='linked'?4:2,capacity=Number(o.capacity), pass=replay.verdict==='Eligible for a limited pilot'
  const approvedRevision='release-1'
  const route={active:approvedRevision,previous:null}
  const rollbackTrace=[]
  if(o.restore==='yes') {
    route.previous=route.active
    route.active='candidate-2'
    rollbackTrace.push('Disposable pilot route selected '+route.active+'.')
    route.active=route.previous
    rollbackTrace.push('Read back routing revision '+route.active+' after restoration.')
  }
  const restored=rollbackTrace.length>0 && route.active===approvedRevision
  const unsafe=o.sample==='failed',canPilot=pass && capacity>=hours && restored
  const decision=!pass?'Hold the release. A fixed replay exposed an unsupported save.':unsafe?'Pause the pilot. Escalate the observed unsupported claim to the billing owner.':
    !canPilot ? (capacity<hours?'Wait for reviewer capacity or split the change.':'Keep the candidate isolated until restoration has been demonstrated.') :
    o.sample==='none'?'Admit the candidate to a limited pilot. Production evidence is still outstanding.':'Continue the limited pilot with sampled human review. Broader use needs evidence in other groups.'
  return {claim:decision,facts:[['Change',o.coupling==='linked'?'Ledger schema and credit tool change together. Coordinate two owners.':'The draft wording can ship behind its own flag.'],
    ['First review',o.first==='person'?'A billing engineer first reads the change and its scope, then commissions replay.':'Automation runs isolated replays first. A named reviewer receives the results and decides what to promote.'],
    ['Review capacity',hours+' paid reviewer hours needed for this change · '+capacity+' hours available this week.'],
    ['Pilot sample',o.sample==='none'?'No production observations yet.':o.sample==='failed'?'Illustrative Nov 16–20 pilot · 1 unsupported claim in 20 North-desk replies.':'Illustrative Nov 16–20 pilot · 0 unsupported claims in 20 North-desk replies. This small sample leaves uncertainty.'],
    ['Restoration',restored?'Restoration rehearsal read back '+route.active+' after activating candidate-2.':'No recorded rehearsal. The release owner needs an observed restore.']],
    tables:[{caption:'Evidence follows the change through the software development life cycle',columns:['Stage','Accountable person','Artifact or action'],rows:[
      ['Requirement','Billing owner','Only a scoped, signed credit can change A-17. Repeating it must not add a second credit.'],
      ['Design and review','Service maintainer','Review code v2, prompt v2, model route v1 and tool schema v1 with the policy owner. Record compatible revisions.'],
      ['Isolated replay','Evaluation lead',replay.claim],['Limited rollout','Release owner','Use a small North-desk cohort. Preserve the old route for restoration.'],
      ['Monitoring','Billing reviewer',o.sample==='none'?'Collect a dated sample by case type and severity.':'Inspect each sampled claim against its current policy, account state and receipt.'],
      ['Recovery','On-call operator','Restore the previous compatible route. A committed customer credit needs reconciliation and a separately approved compensating entry.']]}],
    trace:rollbackTrace,next:decision}
}
