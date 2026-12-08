export const activities = {
  audit: [
    ['Audit a bill','Decision log','rules','Record the fee rule and inputs so a reviewer can reconstruct the charge.'],
    ['Check an edge case','Test harness','harness','Replay a bill at the policy boundary and compare the recorded decision.'],
    ['Find the policy','Search index','retrieval','Show the effective fee schedule beside the bill being investigated.'],
    ['Plan audit time','Review queue','labor','Estimate how much time reviewers need for disputed charges.']
  ],
  lead: [
    ['Set terms','Approval queue','access','An authorized person reviews and approves the proposed terms.'],
    ['Gather evidence','Search index','retrieval','Collect relevant records for the person weighing the terms.'],
    ['Prepare options','Language model','draft','Draft possible terms for the decision maker to revise.'],
    ['Pass the case','Handoff log','handoff','Carry the open questions to the next authorized reviewer.']
  ],
  rules: [
    ['Apply a fee','Rule engine','rules','Calculate the fee from the approved schedule and route missing inputs for review.'],
    ['Check the rule','Test harness','harness','Run boundary cases against independently expected fees.'],
    ['Compare the process','Baseline','baseline','Compare the rule with the current manual fee calculation.'],
    ['Find the schedule','Search index','retrieval','Retrieve the schedule effective on the transaction date.']
  ],
  review: [
    ['Check a reply','Cited draft','draft','AI drafts a support reply. A person checks the cited details before sending it.'],
    ['Find sources','Search index','retrieval','Find the approved article that supports the proposed reply.'],
    ['Grade a reply','LLM judge','judge','Flag replies that may lack support for a person to inspect.'],
    ['Estimate hours','Review queue','labor','Estimate the paid hours people need to check AI replies.']
  ],
  batch: [
    ['Run overnight','Batch queue','models','Process requests overnight when the results can wait until morning.'],
    ['Resume a batch','Checkpoint','durable','Continue completed and pending records after an interruption.'],
    ['Compare batch cost','Baseline','baseline','Compare the batch with the existing on-demand process.'],
    ['Check output quality','Benchmark','benchmark','Evaluate batch results on the same cases as the current service.']
  ],
  call: [
    ['Reply on demand','Model API','models','Serve an occasional request when the caller needs an immediate response.'],
    ['Find current context','Search index','retrieval','Retrieve permitted source material before generating the answer.'],
    ['Limit the call','Tool quota','tools','Set a deadline and request budget for the interactive task.'],
    ['Compare response time','Benchmark','benchmark','Measure completion time and answer quality on representative requests.']
  ],
  group: [
    ['Group requests','Scheduler','durable','Collect work by deadline and retain a checkpoint for each scheduled batch.'],
    ['Route each batch','Orchestrator','flow','Send each group to the appropriate processing path.'],
    ['Review failures','Review queue','labor','Reserve time for people to investigate failed batch items.'],
    ['Check the release','CI evidence','release','Replay routing changes before deploying the new schedule.']
  ],
  reserve: [
    ['Plan peak load','Model server','models','Compare peak and steady demand with the cost of reserved model capacity.'],
    ['Measure demand','Benchmark','benchmark','Run the expected request mix against a candidate serving configuration.'],
    ['Limit callers','Tool gateway','tools','Set per-caller limits to protect capacity during a surge.'],
    ['Compare on demand','Baseline','baseline','Include idle capacity when comparing reservation with on-demand service.']
  ],
  budget: [
    ['Cap a task','Tool quota','tools','Limit how many downstream calls one request can start.'],
    ['Set a deadline','Orchestrator','flow','Stop or return partial work when the task exceeds its time budget.'],
    ['Check the limit','Test harness','harness','Exercise a task that reaches its quota and inspect the returned result.'],
    ['Compare usage','Baseline','baseline','Measure calls and completion quality before changing the budget.']
  ],
  share: [
    ['Reuse a report','Result cache','cache','Reuse a completed report only while its access scope and source versions match.'],
    ['Check permissions','Data policy','isolate','Confirm each caller can access the cached report and its sources.'],
    ['Join an active run','Singleflight','share','Let equivalent callers share a report that is still being prepared.'],
    ['Test revocation','Test harness','harness','Change access after the report is cached and verify the next response.']
  ],
  coalesce: [
    ['Join requests','Singleflight','share','Let matching authorized reads wait for one operation already in progress.'],
    ['Reuse a result','Result cache','cache','Serve a completed result only while its scope and freshness remain valid.'],
    ['Check caller scope','Authorization scope','isolate','Keep requests with different permissions in separate operations.'],
    ['Test cancellation','Concurrency test','harness','Cancel one waiter and confirm another still receives the shared result.']
  ],
  protect: [
    ['Handle a surge','Worker pool','flow','Coordinate bounded work so one busy group does not consume every worker.'],
    ['Set caller limits','Tool quota','tools','Cap concurrent calls for each group and show when requests are delayed.'],
    ['Resume queued work','Checkpoint','durable','Continue waiting tasks after a worker restarts.'],
    ['Compare load','Benchmark','benchmark','Measure completion and wait time for each group under the same surge.']
  ],
  snapshot: [
    ['Read a policy','Versioned file','retrieval','Find the policy version that applies to the decision date.'],
    ['Apply the policy','Rule engine','rules','Use the approved policy conditions to evaluate a known case.'],
    ['Protect the source','Data policy','isolate','Give the reader only the policy material they are allowed to see.'],
    ['Check for updates','Baseline','baseline','Compare the dated snapshot with the authoritative current version.']
  ],
  brief: [
    ['Recall a case','Episode log','memory','Find a prior case and show its date and source in the brief.'],
    ['Find the source','Search index','retrieval','Retrieve the original material behind a remembered summary.'],
    ['Draft the brief','Language model','draft','Summarize the findings and link each claim to the source a person can check.'],
    ['Pass the context','Handoff log','handoff','Give the next reviewer the open questions and the case record.']
  ],
  lookup: [
    ['Find a record','Hybrid search','retrieval','Search permitted sources and show when the selected record was updated.'],
    ['Check access','Data policy','isolate','Filter records by the reader’s current permissions before returning them.'],
    ['Reuse a lookup','Result cache','cache','Reuse a result only within its permitted scope and freshness window.'],
    ['Check search quality','Benchmark','benchmark','Compare retrieved records with known relevant cases.']
  ],
  combine: [
    ['Reconcile facts','Parallel reads','flow','Retrieve independent records and bring their dates and differences together.'],
    ['Find the records','Hybrid search','retrieval','Search authorized sources for each part of the question.'],
    ['Draft a synthesis','Language model','draft','Prepare a cited synthesis that a person can check for conflicting claims.'],
    ['Check source access','Data policy','isolate','Keep restricted records out of the combined reading.']
  ],
  sample: [
    ['Sample replies','Model judge','judge','Flag sampled replies that may fail a stated quality criterion.'],
    ['Select cases','Benchmark','benchmark','Choose a representative sample and record the evaluation conditions.'],
    ['Inspect disagreements','Review queue','labor','Give a reviewer time to examine disputed grades and missed problems.'],
    ['Compare the process','Baseline','baseline','Compare the sample findings with the previous review method.']
  ],
  replay: [
    ['Replay a case','Test fixture','release','Run a known case before release and inspect the changed behavior.'],
    ['Set up the run','Test harness','harness','Reset the environment and record the result of the replay.'],
    ['Compare cases','Benchmark','benchmark','Run both versions on the same cases and retain their results.'],
    ['Hand off a failure','Handoff log','handoff','Give the change owner the failing case and its observed result.']
  ],
  trace: [
    ['Find drift','Anomaly detection','detect','Flag unusual patterns for an analyst to investigate.'],
    ['Inspect alerts','Review queue','labor','Allow analyst time to distinguish real incidents from false alarms.'],
    ['Compare periods','Failure rate','workload','Compare failure rates and case volumes over clearly defined periods.'],
    ['Pass the incident','Handoff log','handoff','Carry the evidence and next owner into the incident investigation.']
  ],
  stage: [
    ['Pilot a change','Release gate','release','Release to a limited group with an owner and a signal to pause.'],
    ['Replay critical cases','Test harness','harness','Check a previously failing case before widening the release.'],
    ['Compare outcomes','Benchmark','benchmark','Compare the pilot with the baseline on matched cases.'],
    ['Prepare recovery','Handoff log','handoff','Give the operator the active revision and rollback decision.']
  ],
  record: [
    ['Read status','Scoped query','access','Check the caller’s authority before returning the requested status.'],
    ['Enforce record scope','Row policy','isolate','Filter the underlying records to those this caller may see.'],
    ['Find the record','Search index','retrieval','Locate the requested record within the permitted collection.'],
    ['Test revoked access','Test harness','harness','Confirm the same request is denied after permission is withdrawn.']
  ],
  limit: [
    ['Limit a view','Data policy','isolate','Return only the fields the person may use for this task.'],
    ['Check authority','Scoped token','access','Validate the caller and the requested resource before reading.'],
    ['Search eligible data','Query filter','retrieval','Apply access filters before ranking the records.'],
    ['Check a warm cache','Test harness','harness','Revoke access and verify that cached results respect the new scope.']
  ],
  preview: [
    ['Check an edit','Change set','durable','Keep the proposed edit and its version while a reviewer considers it.'],
    ['Verify authority','Approval gate','access','Check who can approve the exact edit before applying it.'],
    ['Trace the rule','Rule engine','rules','Show which policy conditions apply to the proposed change.'],
    ['Test recovery','Test harness','harness','Interrupt the edit and confirm the accepted record can be restored.']
  ],
  approve: [
    ['Approve a write','Approval log','access','Record an authorized person’s approval of the exact proposed change.'],
    ['Retain the proposal','Checkpoint','durable','Resume the same pending change after the reviewer returns.'],
    ['Check record scope','Data policy','isolate','Verify that the write affects only permitted records.'],
    ['Pass the decision','Handoff log','handoff','Send the approved change and its receipt to the executing owner.']
  ],
  find: [
    ['Explore text','Vector search','retrieval','Search eligible text for passages related to the question.'],
    ['Protect the corpus','Data policy','isolate','Restrict the searchable collection to the reader’s authorized scope.'],
    ['Measure coverage','Recall at top N','benchmark','Check whether known relevant passages appear in the results.'],
    ['Review candidates','Review queue','labor','Give a person time to inspect ambiguous matches.']
  ],
  cite: [
    ['Rank matches','Filtered search','retrieval','Rank passages within the authorized category by how well they answer the question.'],
    ['Check relevance','Precision at top N','benchmark','For a chosen cutoff N, measure the share of the first N passages that reviewers marked relevant.'],
    ['Resolve disagreements','Review queue','labor','Ask a reviewer to resolve uncertain relevance labels.'],
    ['Verify a claim','Source check','judge','Check separately whether the cited passage supports the specific claim in the answer.']
  ],
  filter: [
    ['Narrow a search','Query filter','retrieval','Search the requested category within the authorized collection.'],
    ['Enforce access','Data policy','isolate','Apply the reader’s permissions before returning candidates.'],
    ['Check missed records','Benchmark','benchmark','Inspect known relevant records that the filter excluded.'],
    ['Use an exact key','Rule lookup','rules','Fetch a known record directly when its identifier is available.']
  ],
  rank: [
    ['Rank passages','Reranker','retrieval','Reorder eligible passages and show the strongest matches for review.'],
    ['Check a citation','LLM judge','judge','Flag a citation that may not support the generated claim.'],
    ['Measure ranking','Benchmark','benchmark','Compare the ranking with labeled relevant passages.'],
    ['Protect the candidates','Data policy','isolate','Ensure restricted passages never enter the ranking set.']
  ],
  policy: [
    ['Share guidance','Policy store','rules','Publish the approved policy version to the teams allowed to use it.'],
    ['Find a policy','Search index','retrieval','Retrieve the guidance applicable to the current question.'],
    ['Limit readership','Data policy','isolate','Check which teams can access each policy collection.'],
    ['Pass an update','Handoff log','handoff','Tell the policy owner which version changed and what remains to review.']
  ],
  inspect: [
    ['Review input','Input checks','isolate','Treat submitted content as data within its authorized processing boundary.'],
    ['Find its source','Search index','retrieval','Show the origin and date of material used in the response.'],
    ['Route for review','Review queue','labor','Send questionable submissions to a person for inspection.'],
    ['Exercise the boundary','Test harness','harness','Try an input that attempts to redirect the workflow and inspect the result.']
  ],
  scope: [
    ['Scope a record','Row policy','isolate','Enforce record-level access at the data source.'],
    ['Check authority','Scoped token','access','Validate the person’s authority to request the record.'],
    ['Find eligible rows','Query filter','retrieval','Search only the records the requester may see.'],
    ['Test revocation','Test harness','harness','Remove a permission and check the next query and cached response.']
  ],
  isolate: [
    ['Separate work','Sandbox','isolate','Keep processing and outputs within the authorized boundary.'],
    ['Limit tool access','Tool gateway','tools','Restrict the operations and resources available to the task.'],
    ['Verify permissions','Scoped token','access','Check the caller’s authority before opening the workspace.'],
    ['Test separation','Test harness','harness','Run the same request under different identities and inspect each result.']
  ],
  split: [
    ['Isolate an edit','Feature flag','release','Release the independent change behind a reversible flag.'],
    ['Check the change','Test harness','harness','Exercise the changed behavior independently of unrelated edits.'],
    ['Record the baseline','Baseline','baseline','Compare the isolated change with the current behavior.'],
    ['Pass the rollout','Handoff log','handoff','Give the operator the flag owner and a clear rollback condition.']
  ],
  reviewChange: [
    ['Inspect the run','CI evidence','release','Read the automated results and inspect the behavior changed by the release.'],
    ['Replay a case','Test harness','harness','Run a previously failing case in a clean test environment.'],
    ['Compare versions','Benchmark','benchmark','Compare both versions on the same representative tasks.'],
    ['Assign the review','Review queue','labor','Allow the reviewer time to inspect evidence and resolve questions.']
  ],
  join: [
    ['Check services','Contract test','release','Exercise the boundary between services before the change is released.'],
    ['Reproduce a failure','Test harness','harness','Run a known integration failure with the relevant service fixtures.'],
    ['Coordinate rollout','Orchestrator','flow','Order dependent changes so each service has a compatible counterpart.'],
    ['Hand off recovery','Handoff log','handoff','Give the operator the dependency order and the rollback decision.']
  ],
  plan: [
    ['Assign owners','Coordinator','flow','Name the owner and dependency for each step of the rollout.'],
    ['Stage the change','Release gate','release','Start with a limited group and identify when to pause.'],
    ['Resume after pause','Checkpoint','durable','Retain completed steps and reconcile uncertain effects before continuing.'],
    ['Pass the plan','Handoff log','handoff','Give the next owner the current state and open decisions.']
  ],
  specialist: [
    ['Assign a case','Review queue','labor','Reserve specialist time for each infrequent case that needs careful review.'],
    ['Gather evidence','Search index','retrieval','Find the records the specialist needs to assess the case.'],
    ['Check authority','Approval gate','access','Confirm who can accept the specialist’s recommendation.'],
    ['Pass the case','Handoff log','handoff','Carry the evidence and unresolved questions to the decision owner.']
  ],
  route: [
    ['Rank cases','Risk model','predict','Prioritize incoming cases using a score validated for the available data.'],
    ['Define exceptions','Rule engine','rules','Route cases that meet a known policy condition to the right queue.'],
    ['Plan queue capacity','Review queue','labor','Compare the ranked workload with available reviewer hours.'],
    ['Check missed cases','Benchmark','benchmark','Measure missed cases and false alarms against labeled outcomes.']
  ],
  spot: [
    ['Check a draft','Review form','labor','A person checks each occasional draft and records corrections.'],
    ['Prepare the draft','Language model','draft','Generate a first pass for that person to review.'],
    ['Find support','Search index','retrieval','Show the source material beside the draft.'],
    ['Compare effort','Baseline','baseline','Measure review time against the existing way of preparing the response.']
  ],
  automate: [
    ['Screen a batch','Classifier','predict','Prioritize repeatable cases for a defined screening task.'],
    ['Apply a known rule','Rule engine','rules','Handle cases whose policy conditions can be checked directly.'],
    ['Sample the results','Review queue','labor','Give reviewers time to inspect a sample of screened cases for possible errors.'],
    ['Measure missed cases','Benchmark','benchmark','Compare classifier results with labeled cases and the existing process.']
  ],
  traceStep: [
    ['Verify a run','Rule trace','rules','Keep the rule version and inputs used for each consequential decision.'],
    ['Replay the decision','Test harness','harness','Run a boundary case and compare the resulting trace with the expected outcome.'],
    ['Find the source','Search index','retrieval','Retrieve the policy that authorized the rule at the time.'],
    ['Review an exception','Review queue','labor','Assign a person to inspect cases the rule cannot resolve.']
  ],
  decide: [
    ['Check impact','Approval gate','access','An authorized person weighs the consequences before the action proceeds.'],
    ['Collect evidence','Search index','retrieval','Gather the records needed to understand who may be affected.'],
    ['Draft alternatives','Language model','draft','Prepare options for the decision maker to question and revise.'],
    ['Pass the decision','Handoff log','handoff','Carry the approved action and open conditions to its owner.']
  ],
  rule: [
    ['Apply policy','Lookup table','rules','Use the approved policy to resolve a predictable low-impact case.'],
    ['Check exceptions','Test harness','harness','Exercise a case with missing data and verify its review route.'],
    ['Find the policy','Search index','retrieval','Show the policy version behind the decision.'],
    ['Compare the process','Baseline','baseline','Compare the rule with the current manual route on the same cases.']
  ],
  suggest: [
    ['Edit a reply','Draft model','draft','A person edits the suggested reply before sharing it.'],
    ['Find support','Search index','retrieval','Show the approved source used for the draft.'],
    ['Check the draft','LLM judge','judge','Flag possible unsupported statements for the person to inspect.'],
    ['Plan the review','Review queue','labor','Estimate the time people need to check and correct suggestions.']
  ],
  signoff: [
    ['Request review','Human gate','access','Ask the authorized owner to approve the specific high-impact action.'],
    ['Gather context','Search index','retrieval','Provide the owner with relevant records and source dates.'],
    ['Retain the request','Checkpoint','durable','Keep the pending request intact while the owner considers it.'],
    ['Pass the approval','Handoff log','handoff','Give the executor the approved action and its review record.']
  ],
  gate: [
    ['Pilot a release','Canary','release','Limit the initial rollout and pause if the agreed signal appears.'],
    ['Compare the pilot','Benchmark','benchmark','Compare pilot outcomes with the baseline on matching conditions.'],
    ['Check capacity','Review queue','labor','Ensure reviewers can inspect the pilot’s exceptions.'],
    ['Prepare rollback','Handoff log','handoff','Give the operator the revision, owner and rollback condition.']
  ],
  trial: [
    ['Fill a template','Template','rules','Use an approved template for a small, easily corrected task.'],
    ['Prepare a variation','Language model','draft','Draft an alternative for a person to inspect before use.'],
    ['Compare the work','Baseline','baseline','Compare the trial with the current process on the same task.'],
    ['Check the result','Review queue','labor','Record the time needed to review and correct the trial.']
  ],
  sampleBatch: [
    ['Spot outliers','Anomaly detection','detect','Flag unusual batch results for investigation rather than treating them as confirmed errors.'],
    ['Inspect the sample','Review queue','labor','Assign reviewers to examine the flagged items and a comparison sample.'],
    ['Compare periods','Failure rate','workload','Show the rate and volume of failed items for each observed period.'],
    ['Test the detector','Benchmark','benchmark','Compare alerts with known incidents and false alarms.']
  ]
}
