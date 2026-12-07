// Keys follow examplesFor: the risk comparison's trace outcome uses traceStep.
// An omitted outcome keeps the leading method's usual implementation example.
export const outcomeTools = {
  audit:{name:'OPA decision logs',fit:'Record the rule decision and its inputs for a reviewer to trace the charge.'},
  batch:{name:'vLLM offline',fit:'Run an offline batch of prompts with vLLM when answers can wait.'},
  call:{name:'OpenAI API',fit:'Send an occasional request to an on-demand model API.'},
  snapshot:{name:'Git version history',fit:'Find the policy revision recorded for the relevant date and check its effective date.'},
  stage:{name:'Argo Rollouts',fit:'Release to a limited group and use observed signals to pause or continue.'},
  record:{name:'OAuth scope',fit:'Limit the credential used to request the status and check access at the service.'},
  find:{name:'kNN search',fit:'Find the nearest passage vectors to the question vector within the eligible collection.'},
  cite:{name:'Elasticsearch',fit:'Filter by access and category, then rank the eligible passages before citing an answer.'},
  filter:{name:'Boolean query',fit:'Apply the requested metadata and access filters to the search.'},
  rank:{name:'Elastic reranking',fit:'Reorder eligible passages using a relevance model before a person checks them.'},
  inspect:{name:'JSON Schema',fit:'Validate the expected shape of submitted data while treating its contents as untrusted.'},
  isolate:{name:'Sandbox runtime',fit:'Run the task with constrained resources and keep its output within the authorized boundary.'},
  split:{name:'LaunchDarkly',fit:'Put an independent change behind a feature flag that the team can turn off.'},
  join:{name:'Pact',fit:'Test the contract between services before releasing a shared interface change.'},
  spot:{name:'doccano',fit:'Use an annotation interface to review a draft and record corrections.'},
  automate:{name:'scikit-learn',fit:'Train and evaluate a classifier on labeled examples before screening a batch.'},
  traceStep:{name:'OPA decision logs',fit:'Keep the decision and its inputs so a reviewer can reconstruct a consequential rule.'}
}
