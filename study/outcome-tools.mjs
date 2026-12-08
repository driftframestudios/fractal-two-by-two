// Keys follow examplesFor: the risk comparison's trace outcome uses traceStep.
// An omitted outcome keeps the leading method's usual implementation example.
const approval={name:'Camunda',fit:'Assign a user task to an authorized reviewer and record their decision before proceeding.'}
export const outcomeTools = {
  lead:approval, approve:approval, decide:approval, signoff:approval,
  trial:{name:'Handlebars',fit:'Render the draft using an approved template and the supplied fields.'},
  protect:{name:'Celery',fit:'Set worker concurrency and queue routing so one job type cannot occupy every worker.'},
  audit:{name:'OPA decision logs',fit:'Record the rule decision and its inputs for a reviewer to trace the charge.'},
  batch:{name:'vLLM offline',fit:'Run an offline batch of prompts with vLLM when answers can wait.'},
  call:{name:'OpenAI API',fit:'Send an occasional request to an on-demand model API.'},
  snapshot:{name:'Git version history',fit:'Find the policy revision recorded for the relevant date and check its effective date.'},
  stage:{name:'Argo Rollouts',fit:'Release to a limited group and use observed signals to pause or continue.'},
  record:{name:'Keycloak',fit:'Limit the credential used to request the status and check access at the service.'},
  find:{name:'Elastic kNN',fit:'Find the nearest passage vectors to the question vector within the eligible collection.'},
  cite:{name:'Elasticsearch',fit:'Filter by access and category, then rank the eligible passages before citing an answer.'},
  filter:{name:'Elastic bool query',fit:'Apply the requested metadata and access filters to the search.'},
  rank:{name:'Elastic reranking',fit:'Reorder eligible passages using a relevance model before a person checks them.'},
  inspect:{name:'JSON Schema',fit:'Validate the expected shape of submitted data while treating its contents as untrusted.'},
  isolate:{name:'gVisor',fit:'Run the task with constrained resources and keep its output within the authorized boundary.'},
  split:{name:'LaunchDarkly',fit:'Put an independent change behind a feature flag that the team can turn off.'},
  join:{name:'Pact',fit:'Test the contract between services before releasing a shared interface change.'},
  spot:{name:'doccano',fit:'Use an annotation interface to review a draft and record corrections.'},
  automate:{name:'scikit-learn',fit:'Train and evaluate a classifier on labeled examples before screening a batch.'},
  traceStep:{name:'OPA decision logs',fit:'Keep the decision and its inputs so a reviewer can reconstruct a consequential rule.'}
}

// A column exposes the record to inspect and the person who can act on it.
export const outcomeProof = {
  batch:['Completed batch log','Batch operator'], call:['Request receipt','API owner'],
  group:['Batch manifest','Scheduling lead'], reserve:['Peak load trace','Capacity planner'],
  budget:['Per-task usage','Platform owner'], share:['Cache entry scope','Data owner'],
  coalesce:['Joined request IDs','Service engineer'], protect:['Queue depth','On-call lead'],
  snapshot:['Effective revision','Policy owner'], brief:['Source extracts','Case reviewer'],
  lookup:['Matched record ID','Records owner'], combine:['Reconciliation log','Data steward'],
  sample:['Rated answers','Evaluation lead'], replay:['Replay results','Test maintainer'],
  trace:['Outcome history','Quality analyst'], stage:['Canary metrics','Release lead'],
  record:['Access log','Record owner'], limit:['View definition','Data steward'],
  preview:['Proposed changes','Case owner'], approve:['Signed decision','Approver'],
  find:['Retrieved passages','Search engineer'], cite:['Cited clause','Policy reviewer'],
  filter:['Eligible records','Access owner'], rank:['Relevance labels','Evaluation lead'],
  policy:['Published version','Policy owner'], inspect:['Validation report','Input reviewer'],
  scope:['Query permissions','Data steward'], isolate:['Sandbox policy','Platform engineer'],
  split:['Flag settings','Feature owner'], reviewChange:['Test run log','Maintainer'],
  join:['Contract results','API owner'], plan:['Deployment plan','Release manager'],
  rules:['Applied rule version','Policy owner'], review:['Reviewed reply','Support lead'],
  audit:['Calculation trace','Audit lead'], lead:['Decision brief','Decision maker'],
  specialist:['Expert assessment','Domain expert'], route:['Exception queue','Triage lead'],
  spot:['Corrected drafts','Reviewer'], automate:['Validation sample','Quality lead'],
  traceStep:['Step history','Process analyst'], decide:['Approval record','Approver'],
  rule:['Rule inputs','Policy owner'], suggest:['Edited draft','Author'],
  signoff:['Case sign-off','Named approver'], gate:['Rollout cohort','Release owner'],
  trial:['Paired drafts','Trial lead'], sampleBatch:['Sample findings','Batch reviewer']
}
