// Shared checks travel with a topic when the visitor changes industries.
export const topics={
  methods:{
    checks:[
      ['Simplest approach','Use an exact lookup or rule for a defined answer. Compare prediction with the existing process when outcomes are uncertain. A template can explain a routine decision.'],
      ['What it predicts','Define the event, eligible population and time horizon. Try logistic regression as a baseline. Compare gradient-boosted trees such as XGBoost or CatBoost on later cases.'],
      ['Features at intake','Use only information available when the decision was made. Keep later corrections, outcomes and duplicate cases out of training inputs.'],
      ['Label quality','Ask a second reviewer to label difficult cases. Historical approval decisions may describe past practice better than the target outcome.'],
      ['Threshold and queue','Choose a cutoff on separate tuning data. Compare the cost of misses, extra reviews and delayed cases at a feasible queue size.'],
      ['Review errors','Inspect false alarms and misses by group. A false alarm consumes review time. A missed case can have a very different cost.'],
      ['Calibration check','If a score is a probability, compare predicted and observed rates across score bands on independent data. A useful ranking can still have poor calibration.'],
      ['Signal','Isolation Forest looks for observations that are easy to isolate. A streaming Random Cut Forest can track unusual new events against a changing reference.'],
      ['Score scale','Check the direction and units of each implementation’s score before setting a threshold. An anomaly score alone gives no event probability.'],
      ['Competing explanation','Check seasonal demand, missing data and instrumentation changes before interpreting an unusual signal as a fault.'],
      ['Review responsibility','Name the person who can decide exceptions, the evidence they receive and the path for correcting an error.']
    ],sources:['classifier','boost','cat','forest','rcf','gallery']
  },
  sources:{
    checks:[
      ['Reader','Determine which records this person can access before searching. Apply the same permissions to snippets, citations and cached answers.'],
      ['Freshness','Keep the effective date, index version and source revision together. Check that replacements and removals reach the index.'],
      ['Search','Use an exact key when available. BM25 ranks lexical matches. Embeddings can recover paraphrases. Reciprocal rank fusion combines ranked lists using positions. Compare with a single search before adding a reranker.'],
      ['Source and version','Preserve a document ID, page or section and version. For OCR, retain the page image and coordinates of the extracted field.'],
      ['Supporting passage','Check that the cited text supports the specific claim. A high rank only indicates where the search placed it.'],
      ['Coverage','Identify every fact needed for the decision, including exceptions and linked documents. A selected passage can be relevant and still leave a key condition unresolved.'],
      ['Service response time','Measure real requests from arrival through retrieval, reranking and delivery. Report slow requests and timeouts separately.']
    ],sources:['rank','rrf','ocrSource','ocrQuality']
  },
  precision:{
    checks:[
      ['Precision at top N','Choose a positive cutoff N before evaluation. Count relevant items in the first N slots and divide by N. Under the trec_eval convention an empty slot contributes zero.'],
      ['Judgments','Specify the unit, deduplication rule and relevance threshold. Track unjudged items and review them before treating them as irrelevant.'],
      ['Short lists','Elasticsearch’s precision scorer divides by the hits it counts, which can exclude unjudged hits. To reproduce fixed-N precision on a short list, score empty positions as misses.'],
      ['Comparison','Use the same queries and cutoff for each system. Report how precision changes with recall and review time.']
    ],sources:['precision','elasticPrecision','rank']
  },
  recall:{
    checks:[
      ['Recall at top N','Divide relevant items in the first N by all known relevant items in the eligible set for the same question. Each item counts once.'],
      ['Reference set','Judge items beyond the candidate’s own results. Incomplete judgments can make a system look more complete than it is.'],
      ['Empty reference set','Report cases with zero known relevant items separately. For search, check whether the system can explain that it lacks sufficient evidence.'],
      ['Hit rate','With one correct item per query, average recall at N equals Hit@N. With multiple relevant items, one hit can still leave critical evidence missing.'],
      ['Coverage','Review misses by severity and group. For retrieval, inspect answer support separately from document recall.']
    ],sources:['recall','rank']
  },
  benchmark:{
    checks:[
      ['Benchmark','Fix a task population, versioned inputs, expected outcomes and a baseline. Keep held-out cases separate from development.'],
      ['System','Identify code, model, prompts, retrieval index, tools, permissions and execution environment for each candidate.'],
      ['Run conditions','Record the starting state, sampling settings, budgets, dates and timeout policy. Separate failed setup from a valid task failure.'],
      ['Harness and graders','The agent harness supplies its tools and control loop. The evaluation harness prepares the task, runs it, captures evidence and scores it. Inspect AI organizes work into datasets, solvers and scorers.'],
      ['Attempts','Report repeated attempts per task. Succeeding at least once and succeeding consistently measure different behavior. Account for retries and their cost.'],
      ['Judge disagreement','Check objective outcomes directly. For an LLM-as-judge, compare a defined rubric with independent human judgments and inspect disagreements, position bias and verbosity bias.'],
      ['Matched comparison','Change the component under review. Keep the same inputs, permissions and resource limits or document what changed.'],
      ['Uncertainty','Give sample size, selection method, group variation and limitations. Related repeats of one task provide less independent evidence than new cases.'],
      ['Exposure and grader gaming','Check for overlap with training or tuning material. Verify the final state independently of what the agent claims and test shortcuts the grader might reward.']
    ],sources:['eval','evalCode','attempts','judge','orientation','reception']
  },
  llm:{
    checks:[
      ['Language model operations (LLMOps)','Start with a task where variable language adds value. Compare with a template or existing workflow for quality, cost, risk and response time.'],
      ['Input and output','Constrain the context to authorized evidence, separate document text from instructions and validate structured outputs. A valid schema checks shape. Each claim still needs support.'],
      ['Grounding','Tie claims to source passages. Check dates, amounts and identifiers with code when possible. Let reviewers resolve ambiguity.'],
      ['Evaluation','Keep representative requests and hard failures. Test prompt injection, missing evidence and unexpected tool responses alongside ordinary work.'],
      ['Monitoring','Record model, prompt and index versions with minimized telemetry. Review unsupported claims, latency, usage, human corrections and drift after changes.']
    ],sources:['context','eval','judge','telemetry']
  },
  access:{
    checks:[
      ['Current grant','Resolve the reader, acting service, tenant, resource and permitted operation for each request. Limit retrieval before ranking.'],
      ['Effective service grant','Use a credential intended for the receiving service. A delegated token can narrow access. The receiving service checks each action.'],
      ['Lookup key','Partition caches and recalled examples by effective scope and source revision. Recheck the current grant on reuse.'],
      ['Read result','Test a revoked grant against direct reads, search, stored responses and recalled examples. Inspect what the caller can actually see.'],
      ['Binding','Bind approval to a specific action, inputs, resource version, approver and expiry. Recheck them at execution.'],
      ['Recorded approval','Record who approved what and when. Request a new decision when a material input changes.'],
      ['Observed result','Verify the resulting record or receipt. Distinguish a declined action from an uncertain outcome after a timeout.']
    ],sources:['tenure','mcp','scoped']
  },
  memory:{
    checks:[
      ['Working state','Keep the current task, unresolved inputs and checkpoint together. Recheck identity, permissions and versions on resume.'],
      ['Episodic example','Remember a specific event with a date and source. A previous resolution can inform a new case but carries no authority to decide it.'],
      ['Semantic fact','Record a durable fact with its source, scope, valid period and owner. Correct the source and refresh derived summaries.'],
      ['Semantic preference','Let a person inspect and correct remembered preferences. Keep them separate from mandatory policy.'],
      ['Procedural instruction','Version the steps the system follows. A reviewed procedure governs future action even when an older episode used different steps.'],
      ['Case time','Separate when something happened from when it became known.'],
      ['Current source','Retrieve the version applicable to the question and check whether later corrections affect the answer.'],
      ['Source of authority','Give each memory an owner, scope and lifetime. Apply correction, expiry and removal across checkpoints, indexes and dependent caches.']
    ],sources:['memory','context','interrupts','ingress']
  },
  burst:{
    checks:[
      ['Workload','Measure arrivals, concurrency, payload size and bursts by tenant. Include duplicate requests, cancellations and slow dependencies.'],
      ['Proposed limits','Set bounds on active jobs, queue depth, downstream calls, retries and total time. Reserve a recovery path when a queue fills.'],
      ['Proposed service target','Choose a percentile and time window for a user-visible result. Count timeouts and rejected requests alongside latency.'],
      ['Queue delay and first output','Separate arrival, service start, first useful output and completion. A short first response can mask a long wait for the final result.'],
      ['Reuse key','Coalesce identical in-flight work for equivalent permissions and inputs. A caller can cancel its wait while other callers continue. Cache completed results only for their valid lifetime.'],
      ['Prefix caching','Model servers such as vLLM can reuse work on identical token prefixes. They still generate the answer. Keep tenant isolation explicit.']
    ],sources:['inflight','prefix','cache','telemetry','pending']
  },
  workflow:{
    checks:[
      ['Controller','Use a fixed sequence for known steps. Routing chooses a branch. Parallel workers perform independent tasks. In hierarchical orchestration a coordinator delegates and reconciles results.'],
      ['ReAct','An agent can choose its next tool from the last observation. Give it a stopping rule and a route to a person when evidence conflicts.'],
      ['Dependencies','Specify prerequisite data and how to join partial results. Keep actions that change shared state ordered where one depends on another.'],
      ['Boundaries','Budget time, tool calls and retries per task. Limit each worker’s scope and make interruption and cancellation explicit.'],
      ['Tool contract','Describe typed inputs, outputs and errors. The Model Context Protocol (MCP) can expose a tool schema. Its service still verifies the caller and authority.'],
      ['Tool trace','Link the request to tool calls and outcomes with trace and span IDs. Keep secrets and personal content out of attributes. Record only what the operator needs to diagnose failures.'],
      ['Final state','Record an operation ID, accepted revision and receipt. Reconcile a lost reply before retrying a write. Confirm the resulting state independently.']
    ],sources:['react','patterns','reactTool','mcp','a2a','interrupts','telemetry']
  },
  release:{
    checks:[
      ['Change','Track the requirement through design, code, data, model, prompt, schema and tests. Name the dependencies that must deploy together.'],
      ['First review','Agree who checks the change, what automation covers and how to handle disagreement. A reviewer needs direct evidence of the affected behavior.'],
      ['Isolated replay','Exercise the new and prior versions on matched tasks. Keep credentials and external writes separate from evaluation.'],
      ['Review capacity','Allow time to investigate failures and disagreements. Decide which risks require review before rollout.'],
      ['Pilot sample','Define eligibility, dates, stop conditions and an accountable operator. Observe the limited rollout before expanding it.'],
      ['Monitoring','Compare task outcomes, service health and corrections by release version. Record the denominator and observation window.'],
      ['Restoration','Rehearse rollback to a compatible version and verify live behavior. Reconcile durable writes separately because a code rollback leaves them in place.']
    ],sources:['stage','migrationCode','pr','stewardship','collaboration']
  },
  workload:{
    checks:[
      ['Failure rate and workload','A higher rate can coexist with fewer cases. Compare events with eligible volume and time coverage before allocating reviewers.'],
      ['Review capacity','Multiply expected case volume by handling time for each type of work. Include rework, handoffs and required sampling. Compare the total with available paid hours.'],
      ['Observation period','Check which days and populations each period covers. When the sampling scheme differs, compare equivalent periods or explain the difference.'],
      ['Published example','SECOM records semiconductor test outcomes. The July and August comparison illustrates rate and volume. Staffing also requires the team’s own measured handling times.']
    ],sources:['secom','secomRows','projection']
  }
}
