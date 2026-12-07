// The same readings supply the inspector and the static learning page.
const method = (name, fit, alternative, proof, reference, url) =>
  Object.freeze({name, fit, alternative, proof, reference, url})

export const methods = {
  rules:method('Rules and lookup',
    'A fee schedule or permission policy already defines the answer. Encode the rule, its effective date and its exception path. Keep each decision traceable to the version used.',
    'A fixed lookup is enough for an exact key. Consider a learned predictor when the outcome is uncertain and past cases can teach a useful pattern.',
    'Give the policy owner a case on the boundary and a case with missing data. The second needs an explicit next step.',
    'Google · Rules of ML','https://developers.google.com/machine-learning/guides/rules-of-ml'),
  predict:method('Traditional ML',
    'A team wants to prioritize cases using labeled outcomes and features available at decision time. Start with a simple score or logistic regression. Compare XGBoost for nonlinear interactions and CatBoost for categorical features.',
    'Use an explicit rule when policy determines the answer. An open-ended explanation can be drafted separately after a person accepts the prediction.',
    'Hold out later cases or unseen groups. Compare false alarms, missed cases, probability calibration and reviewer workload against the baseline at a chosen threshold.',
    'scikit-learn · Choosing a threshold','https://scikit-learn.org/stable/modules/classification_threshold.html'),
  detect:method('Anomaly detection',
    'A Random Cut Forest can flag unusual patterns in a changing stream. Isolation Forest is a useful comparison for a periodic batch. Either produces a signal for investigation.',
    'A fixed limit may catch the failure with less upkeep. With reliable outcome labels, compare a supervised classifier.',
    'Ask an analyst to inspect false alarms and missed incidents across affected groups. Check whether a rollout changed the instrumentation itself.',
    'Guha et al. · Random Cut Forest','https://www.amazon.science/publications/robust-random-cut-forest-based-anomaly-detection-on-streams'),
  draft:method('Language model drafts',
    'The source supports several good phrasings and someone can check the result. Supply the relevant passages, request a draft and show the evidence beside the claims.',
    'Use an approved template for fixed wording. A classifier may be enough to route the request. Give a person the decision when independent verification is difficult.',
    'Compare corrections, unsupported claims and paid review time with the template. Stop the path when a required source is missing.',
    'Anthropic · Workflows and agents','https://www.anthropic.com/engineering/building-effective-agents'),
  retrieval:method('Retrieval and grounding',
    'Combine lexical search for exact terms with vector similarity for meaning. Apply access scope to the candidate set. Fuse ranked results and optionally rerank a small set before drafting a cited answer.',
    'Use an exact record query for a known identifier. A dated snapshot works when freshness permits. Retrieval adds latency and index maintenance.',
    'Check recall on known relevant records, precision in the displayed set, source dates and whether each citation actually supports the answer.',
    'Elastic · Hybrid search','https://www.elastic.co/docs/solutions/search/hybrid-search'),
  memory:method('Agent memory',
    'Working state carries the current task. Episodic memory recalls earlier cases, semantic memory stores claims or preferences, and procedural memory carries instructions. Keep owner, source, scope and lifetime with each item.',
    'Start with current inputs and explicit state. Use a fresh authoritative lookup for facts that change. Treat a recalled example as a clue to check.',
    'Correct a stale preference, revoke access and resume a case. Verify that later recall reflects the correction and respects the current scope.',
    'LangChain · Memory concepts','https://docs.langchain.com/oss/python/concepts/memory'),
  cache:method('Response caching',
    'Reuse a completed response while its sources, effective permissions and freshness window still match. Include the relevant versions and scope in the lookup. Invalidate the stored result when they change.',
    'If the work is still running, equivalent callers may share the operation. A common prompt prefix can save model processing while producing a fresh answer.',
    'Request the same answer after access changes. Verify that restricted details disappear from the response and its citations, including on a warm cache.',
    'IETF · HTTP caching','https://www.rfc-editor.org/rfc/rfc9111.html'),
  flow:method('Orchestration',
    'Use a sequence for dependencies, a router for distinct tasks, parallel branches for independent checks and a hierarchical coordinator for work discovered along the way. Give each branch a deadline, owner and failure rule.',
    'A fixed workflow is easier to replay when the steps are known. Let a bounded agent select the next step only when observations materially change the route.',
    'Delay one branch and fail another. Check the usable partial result, time budget, cancellation and whether a person can take over.',
    'Anthropic · Orchestration patterns','https://www.anthropic.com/engineering/building-effective-agents'),
  durable:method('Long-running work',
    'A task may wait for review or resume after interruption. Retain a checkpoint and the identity of each external operation. Reconcile an uncertain effect before retrying.',
    'A short, read-only request can run inline. Durable execution adds history, storage and recovery work.',
    'Interrupt the response after a change succeeds. The owner should recover the existing receipt and avoid applying the change again.',
    'Temporal · Workflow execution','https://docs.temporal.io/workflow-execution'),
  models:method('Model serving',
    'Match the model and serving route to demand, input length and response time. Repeated prefixes may reuse attention keys and values during prompt processing. A fresh answer still needs decoding.',
    'Compare a smaller model, a batch and an on-demand service before reserving capacity. Separate prefix reuse from reuse of a completed answer.',
    'Compare time to first token, completion time, review effort and quality on the same workload. Include idle capacity and peak demand.',
    'vLLM · Automatic prefix caching','https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/'),
  share:method('Request coalescing',
    'Concurrent, matching reads can wait for one in-flight operation. Match the normalized request, source version, effective access and freshness needs. Keep separate response envelopes for the callers.',
    'A completed answer cache needs an expiry and invalidation policy. Use independent requests when the work or authority differs.',
    'Run a matching read beside a request from another access scope. Cancel one waiter and check the other caller still receives the right result.',
    'Go · Singleflight','https://pkg.go.dev/golang.org/x/sync/singleflight'),
  tools:method('Tool gateways',
    'A gateway can route Model Context Protocol operations, enforce quotas by caller and tool, and bound in-flight work. In the July 2026 Streamable HTTP revision, method and selected operation names are mirrored into headers.',
    'Use a direct typed service call for a fixed integration. A protocol helps when discovery and interoperability are valuable.',
    'Exercise a slow downstream call with a deadline and a caller at its quota. Distinguish throttling, outstanding concurrency and an operation with an uncertain outcome.',
    'MCP · Versioned transport','https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http'),
  access:method('Delegation and approval',
    'Bind the inbound credential to its intended service. Where supported, exchange it for a narrower downstream credential. Validate the action, resource, version and current authority again before execution.',
    'A scoped read may be sufficient. A high-impact write may need separate approval of exactly what will change. Authentication and business approval answer different questions.',
    'Change the proposed action after review. The previous approval should no longer authorize it. Keep credentials out of prompts and traces.',
    'IETF · OAuth token exchange','https://www.rfc-editor.org/rfc/rfc8693.html'),
  isolate:method('Data isolation',
    'Enforce access on every read, including vector retrieval, memory, caches and exports. Keep untrusted instructions in retrieved material separate from executable policy. Constrain tools and runtime resources independently.',
    'A shared, approved corpus may serve several teams. Use scoped storage or a separate execution boundary when permissions or code execution require it.',
    'The same query under two identities should return only each person’s permitted records. Recheck after revocation, including a warm cache.',
    'MCP · Authorization','https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization'),
  judge:method('LLM-as-judge',
    'Use a model grader for a qualitative criterion such as whether an explanation is supported. Supply a rubric and evidence. Require an explicit verdict, cited support and an uncertainty route.',
    'Use deterministic checks for types, access, totals and observable effects. Escalate uncertain or consequential cases to a qualified reviewer.',
    'Compare the grader with independent human judgments. Reverse answer order and inspect disagreements, false passes and sensitivity to length after a version change.',
    'Zheng et al. · Model judges','https://arxiv.org/abs/2306.05685'),
  release:method('Software delivery',
    'Across the software development life cycle (SDLC), version code, skills, prompts, schemas, models and evaluation cases together. Run focused replay on a change, then exercise live behavior in isolation when model output matters. Roll out gradually with an owner and a recovery signal.',
    'A deterministic workflow can often be checked by fixtures and integration tests. Recorded outputs exercise the surrounding code. A live comparison reveals changes in generation.',
    'Replay a previously incorrect outcome. Verify both the final state and the route taken. Compare quality, tail latency and reviewer time before widening exposure.',
    'Anthropic · Evaluating agents','https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents'),
  benchmark:method('Benchmark results',
    'A test set asks a specific question. Keep the task revision, cases, model, prompt, tools, date, trial policy and scoring rule with the result. Compare two configurations on the same cases.',
    'A fixed set catches regressions. To estimate how well a system will serve your team, sample its actual mix of work and describe the uncertainty. A public score alone leaves that question open.',
    'Check exclusions, failed trials, overlap with training material and differences by task. If the tool permissions changed between runs, repeat the comparison under matched conditions.',
    'NIST · Statistical models for AI evaluation','https://www.nist.gov/publications/expanding-ai-evaluation-toolbox-statistical-models'),
  workload:method('Failure rate and workload',
    'Which period deserves a closer look? A team investigating reliability can check the share of tests that failed. A team staffing a review queue needs the volume of failures and the time each takes.',
    'When coverage differs, compare matched periods or describe the observed windows. Use the actual case mix to estimate staffing.',
    'Check which records were included, where the period starts and ends, and whether each failure creates a separate review.',
    'McCann and Johnston · SECOM (2008)','https://archive.ics.uci.edu/dataset/179/secom'),
  harness:method('Evaluation harness',
    'The evaluation harness sets up an isolated task, supplies fixtures and permissions, runs the system and records the outcome. The agent harness controls the model’s tools, working state and stopping rules during that run.',
    'For a fixed transformation, start with a known input and expected output. For a multi-step task, keep the trace and check the resulting state. Several valid paths may reach it.',
    'Try an agent that reports success after a failed write. Inspect the stored record and the trace. Reset the environment before the next trial and report infrastructure errors separately.',
    'Anthropic · Evaluating agents','https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents'),
  handoff:method('Handoff and recovery',
    'A case moves between people or agent sessions. Keep the goal, completed work, current evidence, open question and next decision owner together. Recheck permissions before resuming.',
    'For a short task, one person can finish with the current context. For recurring work, keep an approved procedure separately from a particular case.',
    'Resume after a team change. Can the new owner tell which action already happened, inspect its receipt and decide whether to continue?',
    'Anthropic · Long-running agents','https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents'),
  baseline:method('A working baseline',
    'Run the existing process on the same cases as the proposed change. Include the work of checking, correcting and escalating each result. A review queue can grow even when generation gets faster.',
    'Use a lookup, template or small classifier as the first comparison. Add the next component when it resolves a specific observed failure.',
    'Compare correct completions, corrections, review hours and missed cases side by side. Identify the group whose work changed and the result that would reverse the decision.',
    'Google · Rules of ML','https://developers.google.com/machine-learning/guides/rules-of-ml'),
  labor:method('Human review',
    'Divide monthly reviews by completed reviews per paid hour. Multiply the resulting hours by the loaded hourly cost. A paid-hour rate already reflects time away from the task.',
    'If the source measures productive time, convert it once using the productive share of paid time. Budget additional escalation and rework separately.',
    'Compare the required hours with funded capacity. Ask the review lead who can cover the difference and which work would move.',
    'Worked review estimate','learn.html#matrix')
}

// Each example belongs to an outcome ID. The matrix projection owns its location.
export const examples = {
  audit:['Audit a bill','Decision log','rules'],
  lead:['Set terms','Approval queue','access'],
  rules:['Apply a fee','Rule engine','rules'],
  review:['Check a reply','Cited draft','draft'],
  batch:['Run overnight','Batch queue','models'],
  call:['Reply on demand','Model API','models'],
  group:['Group requests','Scheduler','durable'],
  reserve:['Plan peak load','Model server','models'],
  budget:['Cap a task','Tool quota','tools'],
  share:['Reuse a report','Result cache','cache'],
  coalesce:['Join requests','Singleflight','share'],
  protect:['Handle a surge','Worker pool','flow'],
  snapshot:['Read a policy','Versioned file','retrieval'],
  brief:['Recall a case','Episode log','memory'],
  lookup:['Find a record','Hybrid search','retrieval'],
  combine:['Reconcile facts','Parallel reads','flow'],
  sample:['Sample replies','Model judge','judge'],
  replay:['Replay a case','Test fixture','release'],
  trace:['Find drift','Isolation Forest','detect'],
  stage:['Pilot a change','Release gate','release'],
  record:['Read status','Scoped query','access'],
  limit:['Limit a view','Data policy','isolate'],
  preview:['Check an edit','Change set','durable'],
  approve:['Approve a write','Approval log','access'],
  find:['Explore text','Vector search','retrieval'],
  cite:['Verify a claim','Source check','judge'],
  filter:['Narrow a search','Query filter','retrieval'],
  rank:['Rank passages','Reranker','retrieval'],
  policy:['Share guidance','Policy store','rules'],
  inspect:['Review input','Input checks','isolate'],
  scope:['Scope a record','Row policy','isolate'],
  isolate:['Separate work','Sandbox','isolate'],
  split:['Isolate an edit','Feature flag','release'],
  reviewChange:['Review results','CI evidence','release'],
  join:['Check services','Contract test','release'],
  plan:['Assign owners','Coordinator','flow'],
  specialist:['Assign a case','Review queue','labor'],
  route:['Rank cases','Risk model','predict'],
  spot:['Check a draft','Review form','labor'],
  automate:['Screen a batch','Classifier','predict'],
  traceStep:['Verify a run','Rule trace','rules'],
  decide:['Check impact','Approval gate','access'],
  rule:['Apply policy','Lookup table','rules'],
  suggest:['Edit a reply','Draft model','draft'],
  signoff:['Request review','Human gate','access'],
  gate:['Pilot a release','Canary','release'],
  trial:['Try a draft','Template','rules'],
  sampleBatch:['Spot outliers','Random Cut Forest','detect']
}

export const shelfWords = {
  search:'Find a method or concept', empty:'Try a task, a tool or a different term.',
  heading:'Compare methods', other:'Other approaches', proof:'What to check', why:'When it fits',
  activities:'Activities', technologies:'Technologies', pointLayer:'Show on the cube',
  back:'Back to cube', related:'Other choices', detail:'Technical detail', jump:'Choose this option',
  opening:'Open', selected:'Selected', source:'Read more', returnPath:'Return to',
  pointHelp:'Choose an example to see how it works.',
  costBasis:'How the estimate works',
  example: (a, b) => a + ' · ' + b,
  label: (topic,what) => topic + ' · ' + what
}

const periods = [
  {name:'July 19–31',failed:14,tested:63},
  {name:'August 1–31',failed:51,tested:555}
]
const readings = {
  rate:['Failure rate','July had the higher failure rate. Its records cover part of the month.'],
  volume:['Workload','August had more failures to review. Staffing also depends on time per case.']
}
export function comparePeriods(lens) {
  const rate = row => Math.round(100 * row.failed / row.tested)
  const leader = lens === 'rate' ? Math.max(...periods.map(rate)) : Math.max(...periods.map(p => p.failed))
  const label = p => lens === 'rate' ? rate(p) + '%' : p.failed + ' failed tests'
  return '<p>' + readings[lens][1] + '</p>' + periods.map(p => {
    const item = p.name + ' · ' + label(p)
    const leading = (lens === 'rate' ? rate(p) : p.failed) === leader
    return '<p>' + (leading ? '<strong>' + item + '</strong>' : item) + '<br>' + p.failed + ' of ' + p.tested + ' tests failed.</p>'
  }).join('')
}
export function dataExample(interactive) {
  const controls = Object.entries(readings).map(([id,terms]) =>
    '<button type="button" data-lens="' + id + '" aria-pressed="' + (id === 'rate') + '">' + terms[0] + '</button>').join('')
  return '<div class="data-example"><h4>Semiconductor tests in 2008</h4>' + (interactive
    ? '<div class="lenses">' + controls + '</div><div aria-live="polite">' + comparePeriods('rate') + '</div>'
    : comparePeriods('rate') + '<p>' + readings.volume[1] + '</p>') +
    '<p>Monthly groups and rounded rates from McCann and Johnston’s <a href="https://doi.org/10.24432/C54305" target="_blank" rel="noopener noreferrer">SECOM</a>. ' +
    '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p></div>'
}
export function methodText(id, interactive = true) {
  const m = methods[id]
  const words = shelfWords
  return '<h3>' + m.name + '</h3><p>' + m.fit + '</p>' + (id === 'workload' ? dataExample(interactive) : '') + '<h4>' + words.other + '</h4><p>' + m.alternative +
    '</p><h4>' + words.proof + '</h4><p>' + m.proof + '</p><a href="' + m.url +
    '" target="_blank" rel="noopener noreferrer">' + m.reference + '</a>'
}

// Each tile offers a concrete task, alternatives and checks under the same conditions.
const topics = {
  rules:['Apply a policy','Rule engine'], predict:['Rank cases','Classifier'],
  detect:['Flag outliers','Anomaly score'], draft:['Draft a reply','Language model'],
  retrieval:['Find sources','Search index'], memory:['Recall a case','Episodic memory'],
  flow:['Divide work','Orchestrator'], durable:['Resume a task','Checkpoint'],
  models:['Serve a model','Inference API'], share:['Join requests','Singleflight'],
  tools:['Limit calls','Tool gateway'], access:['Check access','Scoped token'],
  isolate:['Separate data','Access policy'], judge:['Grade a reply','LLM judge'],
  release:['Pilot a change','Canary release'], labor:['Plan reviews','Review queue'],
  workload:['Compare rates','Failure rate'], benchmark:['Compare runs','Benchmark'], harness:['Replay a case','Test harness'],
  handoff:['Pass the case','Handoff log'], baseline:['Compare work','Baseline']
}
const related = {
  rules:['predict','baseline','harness'], predict:['rules','detect','benchmark'], detect:['workload','predict','labor'],
  draft:['retrieval','judge','labor'], retrieval:['memory','isolate','benchmark'],
  memory:['retrieval','handoff','isolate'], flow:['tools','durable','handoff'],
  durable:['flow','harness','handoff'], models:['baseline','share','benchmark'],
  cache:['share','isolate','harness'], share:['isolate','models','harness'], tools:['access','flow','harness'],
  access:['isolate','tools','handoff'], isolate:['access','memory','harness'],
  judge:['benchmark','harness','labor'], release:['harness','benchmark','handoff'],
  labor:['baseline','draft','handoff']
}
export function examplesFor(area, id) {
  const key = area.x.id === 'determinism' && id === 'trace' ? 'traceStep' : id
  const primary = examples[key]
  return [primary, ...related[primary[2]].map(m => [...topics[m],m])]
}
