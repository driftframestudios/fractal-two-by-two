// Synthetic case. Both the reader and the evaluator start from a new account for each run.
export const caseFile = Object.freeze({account:'A-17', scope:'North', date:'2026-11-12', today:'2026-11-20', version:7, charge:12})
const source = (id, title, version, scope, kind, rank, passage) => ({id, title, version, scope, kind, rank, passage})
const corpus = [
  source('rate','Fee schedule','v3 · from Nov 10','shared','policy',4,'A late posting on or after November 10 carries a $12 fee.'),
  source('faq','Billing desk directory','v1 · from Oct 1','shared','help',3,'The billing desk handles fee questions on weekdays.'),
  source('posting','Posting A-17','v7 · Nov 12','North','ledger',2,'A duplicate late fee of $12 was verified on the November 12 posting.'),
  source('waiver','Waiver standard','v2 · from Nov 1','shared','policy',1,'A reviewer may credit a verified duplicate when the request arrives within 14 days.'),
  source('south','Posting B-04','v2 · Nov 12','South','ledger',5,'The South desk recorded a separate fee enquiry.')
]
const needed = ['rate','waiver','posting']
const allowed = (row, grant) => row.scope === 'shared' || row.scope === grant
const record = id => corpus.find(r=>r.id === id)
function available(row, options) { return allowed(row,options.grant) && !(row.id === 'waiver' && options.source === 'missing') }
const table = (caption, columns, rows) => ({caption,columns,rows})
export const freshAccount = () => ({version:7,credit:0,receipts:new Map()})
export const approved = Object.freeze({approver:'Billing supervisor',actor:'Billing service',scope:'North',account:'A-17',action:'postCredit',amount:12,version:7,policy:'v3',expires:'2026-11-21',key:'fee-17-nov12'})
export function postCredit(account, grant, request, approval, {today=caseFile.today, outcome='saved'}={}) {
  // The person signs the precise operation. A service grant is checked even on a replay.
  if (grant !== 'North' || !approval || today >= approval.expires || approval.approver !== 'Billing supervisor' ||
      approval.actor !== 'Billing service' || !['scope','account','action','amount','version','policy','key'].every(k=>request[k] === approval[k]) ||
      request.scope !== grant || request.account !== caseFile.account || request.action !== 'postCredit' ||
      request.amount !== caseFile.charge || request.policy !== 'v3') return 'Approval unavailable for this change'
  if (account.receipts.has(request.key)) return 'Original receipt returned'
  if (account.version !== request.version) return 'Version changed. Refresh the proposal'
  if (outcome === 'rejected') return 'Store declined the write'
  account.version += 1
  account.credit += request.amount
  account.receipts.set(request.key,{key:request.key,version:account.version,amount:request.amount})
  return outcome === 'lost' ? 'No response. Commit status unknown to caller' : 'Credit receipt returned'
}
export function readReceipt(account, grant, key) { return grant === 'North' ? account.receipts.get(key) : undefined }
export function retrieve(o) {
  const expected = needed.filter(id=>allowed(record(id),o.grant))
  const candidates = corpus.filter(r=>available(r,o))
  const rows = o.mode === 'lookup' ? candidates.filter(r=>r.id === 'rate') :
    o.mode === 'chain' ? needed.flatMap(id=>candidates.filter(r=>r.id === id)) :
      candidates.filter(r=>o.scope !== 'policy' || r.kind === 'policy').sort((a,b)=>b.rank-a.rank).slice(0,Number(o.k))
  const hit = rows.filter(r=>expected.includes(r.id)).length
  const ids = rows.map(r=>r.id)
  const complete = needed.every(id=>ids.includes(id))
  const reason = !ids.includes('posting') && o.grant !== 'North' ? 'The North account is outside the reader’s current grant.' :
    o.source === 'missing' && !ids.includes('waiver') ? 'The current waiver standard is missing.' :
    'The selected evidence does not establish both a duplicate posting and waiver eligibility.'
  return {
    claim: complete ? 'The evidence supports proposing a $12 credit. The billing supervisor decides whether to post it.' :
      o.mode === 'lookup' ? 'The applicable fee is $12. The schedule alone cannot justify a credit.' : 'Hold the credit and ask the billing reviewer for the missing evidence.',
    facts:[['Question','Can we credit the fee on North account A-17?'],['Reader',o.grant === 'revoked' ? 'Former North reviewer · shared policy only' : o.grant+' reviewer'],
      ['Freshness','Use the schedule effective on the Nov 12 posting and recheck the current grant on Nov 20.'],
      ['Search',o.mode === 'lookup' ? 'Exact schedule key and effective date' : o.mode === 'chain' ? 'Schedule → waiver conditions → scoped posting' : 'Fixed illustrative rank within the authorized corpus. Metadata can narrow it further.'],
      ['Precision'+(o.mode==='rank'?' at top '+o.k:''),rows.length?Math.round(100*hit/rows.length)+'% · '+hit+' relevant among '+rows.length+' returned passages':'No passages returned. Precision is undefined.'],
      ['Recall'+(o.mode==='rank'?' at top '+o.k:''),Math.round(100*hit/expected.length)+'% · '+hit+' of '+expected.length+' known relevant authorized passages found'],
      ['Coverage',complete ? 'The schedule, waiver standard and matching posting support the proposed amount.' : reason],
      ['Service response time','Unknown. Ranking and access run in this browser. Server and model timing need their own measurement.']],
    tables:[table('Passages the reader may inspect',['Source and version','Supporting passage'],rows.map(r=>[r.title+' · '+r.version,r.passage]))],
    trace:o.mode === 'chain' ? needed.map(id=>{const p=rows.find(r=>r.id===id);return p ? 'Read '+p.title+' · '+p.version : 'A required source is missing or outside the grant.'}) : [],
    next:complete ? 'Send the cited proposal to the supervisor. A separate approval covers the account, amount and current version.' : 'Request a permitted source from the policy owner. Keep the account unchanged.',
    metrics:{hits:hit,returned:rows.length,eligible:expected.length}, ids
  }
}
export function accessCheck(o) {
  const account = freshAccount()
  const request = {...approved}
  if (o.approval === 'changed') account.version += 1
  if (o.approval === 'amount') request.amount = 24
  const dependencyIds = o.path === 'exact' ? ['posting'] : ['rate','waiver','posting']
  // Derivatives keep the source references. The current grant governs each cached and remembered read.
  const usable = dependencyIds.every(id=>available(record(id),{grant:o.grant,source:'present'}))
  const result = o.path === 'write' ? postCredit(account,o.grant,request,o.approval === 'absent' ? null : approved,
    {today:o.approval === 'expired' ? approved.expires : caseFile.today}) : null
  const label = {exact:'Posting',rank:'Ranked candidates',cache:'Completed answer',episode:'Remembered example',write:'Credit operation'}[o.path]
  const rows = o.path === 'write' ? [['Binding','North · A-17 · post $12 · account v7 · fee schedule v3'],['Effective service grant',o.grant === 'North' ? 'North billed accounts' : 'No North account grant'],
    ['Recorded approval',o.approval === 'absent' ? 'None' : 'Billing supervisor · expires at the start of Nov 21'],['Observed result',result],['Final credit',o.grant === 'North' ? '$'+account.credit : 'Account state withheld from this caller']] :
    [['Current grant',o.grant === 'North' ? 'North ledger and shared policy' : o.grant === 'South' ? 'South ledger and shared policy' : 'Shared policy only'],
     ['Lookup key','The selected path binds the source, tenant, grant and effective revision.'],
     ['Read result',usable ? (o.path === 'episode' ? 'Prior North example approved for inspection. Recheck the current policy.' : 'North duplicate fee · posting v7') :
       o.path === 'rank' ? 'Shared fee policies remain available. The North posting is excluded before ranking.' : 'North record and all derived text withheld.']]
  return {claim:result || (usable ? 'The reviewer can inspect this North example.' : 'The reader may inspect the shared policy. The North account stays private.'),
    facts:rows,tables:[],trace:[label+' requested.','Rechecked the current caller and resource scope.',o.path === 'write' ? result : (usable?'Returned authorized evidence.':'Withheld restricted evidence before display.')],
    next:o.path === 'write' ? account.credit ? 'Keep the receipt. A later reversal is a separate accounting entry with its own approval.' : 'Reopen the current record and request approval for that exact proposal.' :
      'A disclosure cannot be undone. Ask the data owner for authorized access and keep restricted passages out of answers, traces and exports.'}
}
export function resumeMemory(o) {
  const resumed = o.clock !== 'then', expired = o.clock === 'expired', granted = o.grant === 'North'
  const visible = granted && !expired
  const policy = resumed ? 'v3 · $12 from Nov 10' : 'v2 · $18 before Nov 10'
  const contact = o.preference === 'corrected' ? 'secure inbox' : 'postal letter'
  const rows = [
    ['Working state','Case worker','A-17 only · until Nov 21','v1 · awaiting review',visible ? 'Reopen pending proposal and recompute its inputs.' : 'Private case state withheld.','Refresh the case checkpoint.'],
    ['Episodic example','Review lead','North · until Nov 21','v1 · observed Nov 8',visible ? 'An earlier case used the $18 schedule. It cannot set today’s fee.' : 'Prior North example withheld.','Retire the event or annotate its original record.'],
    ['Semantic fact','Policy owner','Shared · until superseded',policy,'Read the schedule effective on the transaction date.','Correct the source and invalidate dependent summaries.'],
    ['Semantic preference','Account holder','A-17 only · until corrected',visible ? (o.preference === 'corrected' ? 'v2 · corrected' : 'v1 · confirmed') : 'Withheld',visible ? 'Send the draft by '+contact+'.' : 'Contact preference withheld.','Replace the old preference in this account’s namespace.'],
    ['Procedural instruction','Billing supervisor','Billing service · review Dec 1','v3 · credit procedure','Check duplicate, current authority, signed amount and receipt.','Publish a reviewed successor to the procedure.']
  ]
  return {claim:granted && !expired ? 'Resume using '+policy+'. The current contact preference is '+contact+'.' : 'Only shared policy and procedure can be used. A billing reviewer must restore case access before continuing.',
    facts:[['Case time',o.clock === 'then' ? 'Nov 8 · original case' : expired ? 'Nov 22 · after case retention expires' : 'Nov 20 · reopened case'],['Current source',policy],['Source of authority','Exact policy lookup gives the applicable fee. Ranked evidence helps find support. A remembered decision gives historical context.']],
    tables:[table('What can carry forward',['Kind','Owner','Scope and lifetime','Version','Available evidence','Correction'],rows)],trace:[],
    next:'Refresh the approved source before sending a draft. Purge old derived entries on correction or revocation and enforce read access even before that cleanup finishes.'}
}
