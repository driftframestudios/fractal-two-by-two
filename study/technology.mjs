export const technology = {
  rules: {
    name: 'Open Policy Agent',
    fit: 'Use a Rego rule to check whether a signed schedule covers the service date. Send unmatched cases to review.',
    alt: 'Use a lookup table for fixed rates and a calculation for tiered fees.',
    check: 'Remove the eligibility date and confirm the policy sends the request to a reviewer.',
    source: 'Open Policy Agent · Rego defaults',
    url: 'https://www.openpolicyagent.org/docs/policy-language'
  },
  predict: {
    name: 'XGBoost',
    fit: 'Rank cases with boosted trees that can split on categories such as request type and service tier.',
    alt: 'Try logistic regression first when the team wants to inspect the weight assigned to each feature.',
    check: 'Save the model as JSON, reload it and verify that the same cases still reach the review queue.',
    source: 'XGBoost · Categorical data',
    url: 'https://xgboost.readthedocs.io/en/stable/tutorials/categorical.html'
  },
  detect: {
    name: 'Isolation Forest',
    fit: 'Flag batches that random splits consistently separate from the rest in unusually few steps.',
    alt: 'Use a fixed alert threshold for a known failure such as an excessive queue delay.',
    check: 'Replay a routine traffic surge alongside an outage and compare which cases reach the analyst.',
    source: 'scikit-learn · IsolationForest',
    url: 'https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html'
  },
  draft: {
    name: 'Claude citations',
    fit: 'Supply the policy as plain text and use citation character ranges to highlight the passage behind a reply.',
    alt: 'Use an approved template when every customer needs the same wording.',
    check: 'Try a policy with a narrow exception and check that the highlighted passage supports the promised outcome.',
    source: 'Anthropic · Citations',
    url: 'https://platform.claude.com/docs/en/build-with-claude/citations'
  },
  retrieval: {
    name: 'Elasticsearch',
    fit: 'Combine keyword and vector results with reciprocal rank fusion, which scores passages by their positions in each list.',
    alt: 'Look up an exact policy ID directly when the caller already knows it.',
    check: 'Try an exact product code and a paraphrased question, then verify the current policy surfaces for both.',
    source: 'Elastic · Reciprocal rank fusion',
    url: 'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion'
  },
  memory: {
    name: 'LangGraph Store',
    fit: 'Store a confirmed preference under a user-specific namespace so another conversation can retrieve it.',
    alt: 'Keep a temporary instruction in the current thread when its scope ends with the case.',
    check: 'Correct the preference, reopen the case and verify that a different account sees only its own settings.',
    source: 'LangGraph · Short-term and long-term memory',
    url: 'https://docs.langchain.com/oss/python/langgraph/add-memory'
  },
  cache: {
    name: 'Redis',
    fit: 'On a cache miss, read the source and store the result with an expiry and an access-specific key.',
    alt: 'Read the source directly when a change must take effect immediately.',
    check: 'Revoke access while the entry is warm and confirm the next request honors the new permissions.',
    source: 'Redis · Cache-aside',
    url: 'https://redis.io/docs/latest/develop/use-cases/cache-aside/'
  },
  flow: {
    name: 'AWS Step Functions',
    fit: 'Run eligibility and inventory checks in a Parallel state and combine their results when both finish.',
    alt: 'Run the checks in sequence when the first one determines which records the next can read.',
    check: 'Fail one branch and check whether a Lambda function already running in the other can still change a record.',
    source: 'AWS · Parallel workflow state',
    url: 'https://docs.aws.amazon.com/step-functions/latest/dg/state-parallel.html'
  },
  durable: {
    name: 'Temporal',
    fit: 'Give each write a stable idempotency key so the receiving service can recognize a retried Activity.',
    alt: 'Run a short read inline when the caller can safely start over.',
    check: 'Drop the reply after a booking succeeds and verify that a retry returns the original reservation.',
    source: 'Temporal · Activity definitions and idempotency',
    url: 'https://docs.temporal.io/activity-definition'
  },
  models: {
    name: 'vLLM',
    fit: 'Use automatic prefix caching to reuse prompt processing when many questions start with the same long document.',
    alt: 'Try a smaller model or shorter replies when generating the answer takes most of the time.',
    check: 'Change the opening paragraph and compare the delay before the first token with the time to finish the reply.',
    source: 'vLLM · Automatic prefix caching',
    url: 'https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/'
  },
  share: {
    name: 'Go singleflight',
    fit: 'Give matching reads the same key so callers in one group can share a report already in progress.',
    alt: 'Cache the completed report when a later request can safely use the same version.',
    check: 'Request the report concurrently from different teams and verify that restricted rows stay with the authorized team.',
    source: 'Go · singleflight package',
    url: 'https://pkg.go.dev/golang.org/x/sync/singleflight'
  },
  tools: {
    name: 'Amazon API Gateway',
    fit: 'Set rate and burst targets on an expensive tool route to slow sudden spikes in requests.',
    alt: 'Use a bounded worker pool when the scarce resource is the number of jobs running at once.',
    check: 'Trigger a 429 response and confirm the caller spaces out retries while the queue recovers.',
    source: 'AWS · HTTP API throttling',
    url: 'https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html'
  },
  access: {
    name: 'OAuth token exchange',
    fit: 'Ask the authorization server for a token scoped to reading an order at a particular downstream service.',
    alt: 'Use a separate approval step when a person must authorize the exact change to an order.',
    check: 'Present the read token to a different service and verify that it rejects the audience mismatch.',
    source: 'IETF · RFC 8693, OAuth 2.0 Token Exchange',
    url: 'https://www.rfc-editor.org/rfc/rfc8693.html'
  },
  isolate: {
    name: 'MySQL views',
    fit: 'Grant access through a filtered, updatable view and use WITH CHECK OPTION to keep edits within its filter.',
    alt: 'Offer a read-only view when a team only needs to inspect its records.',
    check: 'Verify that the view rejects an edit outside its filter and the account cannot bypass it through the table.',
    source: 'MySQL · View security and write checks',
    url: 'https://dev.mysql.com/doc/refman/8.4/en/create-view.html'
  },
  judge: {
    name: 'Ragas Faithfulness',
    fit: 'Have a model break a reply into claims and estimate the share supported by the retrieved passages.',
    alt: 'Use a direct comparison for a date or amount supplied by an authoritative record.',
    check: 'Try a reply that faithfully quotes an expired policy and verify that a separate freshness check catches it.',
    source: 'Ragas · Faithfulness',
    url: 'https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/'
  },
  release: {
    name: 'GitHub Actions CI/CD',
    fit: 'Run a focused replay on each change and require a reviewer before the deployment job enters production.',
    alt: 'Deploy a preview automatically when the team can inspect the change in an isolated environment.',
    check: 'Enable Prevent self-review and verify that the person who started the run needs another reviewer to release it.',
    source: 'GitHub · Deployment environments',
    url: 'https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments'
  },
  benchmark: {
    name: 'EleutherAI lm-eval',
    fit: 'Use the evaluation harness to compare models on one task with the same worked examples in each prompt.',
    alt: 'Replay a sample of local cases when the public task leaves out the work your team handles.',
    check: 'Inspect logged inputs for different examples or formatting before attributing a score change to the model.',
    source: 'EleutherAI · Language Model Evaluation Harness',
    url: 'https://github.com/EleutherAI/lm-evaluation-harness/blob/main/docs/interface.md'
  },
  workload: {
    name: 'OpenTelemetry',
    fit: 'Record outcomes with a counter and review durations with a histogram to see where cases consume staff time.',
    alt: 'Group completed cases by date in a report when a monthly staffing decision can wait.',
    check: 'Replay a retried request and confirm the staff workload reflects the case that actually reached review.',
    source: 'OpenTelemetry · Metrics and instruments',
    url: 'https://opentelemetry.io/docs/concepts/signals/metrics/'
  },
  harness: {
    name: 'Inspect AI',
    fit: 'Build an evaluation task from sample cases, a solver that acts in a sandbox and a scorer that checks the result.',
    alt: 'Use a unit test for a fixed rule with a known outcome.',
    check: 'Have the agent claim that a save succeeded after a failed write and verify the scorer catches the missing record.',
    source: 'Inspect AI · Evaluation tasks',
    url: 'https://inspect.aisi.org.uk/tasks.html'
  },
  handoff: {
    name: 'LangGraph interrupts',
    fit: 'Pause for a reviewer with an interrupt and resume the saved thread with their decision.',
    alt: 'Use a shared case note when the next person can finish the work by hand.',
    check: 'Resume after approval and verify that restarting the interrupted step leaves the original booking intact.',
    source: 'LangGraph · Interrupts and resumption',
    url: 'https://docs.langchain.com/oss/python/langgraph/interrupts'
  },
  baseline: {
    name: 'DummyClassifier',
    fit: 'Use the most frequent training label as a baseline to see how much a classifier gains from case details.',
    alt: 'Compare against the current triage rule when that is the process a new model would replace.',
    check: 'Inspect missed urgent cases, since predicting the common outcome can look accurate when emergencies are rare.',
    source: 'scikit-learn · DummyClassifier',
    url: 'https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html'
  },
  labor: {
    name: 'Label Studio',
    fit: 'Use the lead_time field on completed annotations to compare how long different kinds of review take.',
    alt: 'Use replies checked per paid hour for staffing estimates that include meetings and breaks.',
    check: 'Trace a case sent back for correction and verify that the estimate includes the work of both reviewers.',
    source: 'Label Studio · Annotation fields',
    url: 'https://api.labelstud.io/api-reference/api-reference/annotations/get'
  }
}

// The same example has a task, an implementation, an alternative and a check.
// The second label gives a concrete term for each activity.
const lessons = {
  rules:[['Encode the policy','Rego defaults'],['Look up a fee','Decision table'],['Omit the date','Missing input']],
  predict:[['Rank requests','Boosted trees'],['Try a linear model','Logistic regression'],['Reload the model','JSON model format']],
  detect:[['Flag outliers','Random splits'],['Set an alert','Fixed threshold'],['Replay a surge','False positives']],
  draft:[['Cite a passage','Citation offsets'],['Use fixed wording','Reply template'],['Check exceptions','Claim support']],
  retrieval:[['Combine rankings','Reciprocal rank fusion'],['Find the exact ID','Key lookup'],['Try a paraphrase','Retrieval recall']],
  memory:[['Save a preference','User namespace'],['Keep it local','Thread state'],['Correct a memory','Access isolation']],
  cache:[['Cache a response','Cache-aside'],['Read live data','Origin read'],['Revoke access','Invalidation']],
  flow:[['Run both checks','Parallel state'],['Order the checks','Sequential workflow'],['Fail a branch','Cancellation']],
  durable:[['Retry a write','Idempotency key'],['Finish inline','Synchronous read'],['Lose the reply','Reconciliation']],
  models:[['Reuse a prefix','KV cache'],['Reduce decoding','Smaller model'],['Time the reply','First-token latency']],
  share:[['Join live work','Singleflight key'],['Reuse a result','Response cache'],['Vary permissions','Tenant isolation']],
  tools:[['Absorb bursts','Throttling'],['Bound active jobs','Worker pool'],['Space out retries','HTTP 429']],
  access:[['Delegate a read','RFC 8693'],['Approve the edit','Action approval'],['Change service','Audience check']],
  isolate:[['Limit writes','WITH CHECK OPTION'],['Limit reads','Read-only view'],['Test a bypass','Table privileges']],
  judge:[['Check each claim','Faithfulness'],['Check the amount','Exact match'],['Try an old policy','Source freshness']],
  release:[['Gate a release','GitHub Actions'],['Deploy a preview','Preview environment'],['Require a reviewer','Prevent self-review']],
  benchmark:[['Match the prompts','Few-shot evaluation'],['Replay local work','Local test set'],['Inspect inputs','Sample logs']],
  workload:[['Track time','OTel histogram'],['Group by month','Period totals'],['Replay a retry','Deduplication']],
  harness:[['Run a task','Inspect AI solver'],['Test a rule','Unit test'],['Check the record','State-based scorer']],
  handoff:[['Pause for review','Interrupt'],['Share a case','Handoff note'],['Resume the task','Checkpoint replay']],
  baseline:[['Predict one class','Majority class'],['Use current rules','Policy baseline'],['Find missed cases','False negatives']],
  labor:[['Time the review','Annotation lead_time'],['Use paid hours','Throughput'],['Include corrections','Rework cost']]
}

export function lessonFor([activity,term,id,context]) {
  const tech = technology[id]
  const [how,other,check] = lessons[id]
  return [
    [activity,term,'case',context],
    [...how,'implementation',tech.fit],
    [...other,'alternative',tech.alt],
    [...check,'check',tech.check]
  ]
}

export function implementationText(id) {
  const item = technology[id]
  return '<h4>' + item.name + '</h4><p>' + item.fit + '</p><p>' + item.check +
    '</p><a href="' + item.url + '" target="_blank" rel="noopener noreferrer">' + item.source + '</a>'
}
