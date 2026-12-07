// Public destinations only. The research note records who owns the documents and what was verified.
const org='https://github.com/driftframestudios/'
const gist=org+'gist-registry/blob/12bf53f50dabfc906fa7c9fa9e4bd8c3337752c7/'
const exemplars=org+'human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/'
const enterprise=org+'lims-eln-enterprise-implementation/blob/defb9c0d03d623235a2d4ec196112d41640d4206/'
const program=org+'lims-eln-program-specification/blob/056b816eb6e20b1fe53ae1c71bbb5a75b68bd311/'
const comparative=org+'lims-eln-comparative-evidence/blob/7176d310f0c4cfc4319c8d076d67cc7fe9919a51/'
const r=(title,url,use,standing='Primary documentation')=>({title,url,use,standing})
export const fieldSources={
  elasticPrecision:r('Elasticsearch · PrecisionAtK on GitHub','https://github.com/elastic/elasticsearch/blob/main/modules/rank-eval/src/main/java/org/elasticsearch/index/rankeval/PrecisionAtK.java','Check which returned hits enter the denominator when a ranking has fewer results than the cutoff.','Reference implementation'),
  precision:r('NIST · Precision at a cutoff','https://github.com/usnistgov/trec_eval/blob/main/m_P.c','Check how the reference scorer handles fewer retrieved documents than the cutoff.','Reference implementation'),
  recall:r('NIST · Recall at a cutoff','https://github.com/usnistgov/trec_eval/blob/main/m_recall.c','Inspect the denominator used for each evaluated query.','Reference implementation'),
  rank:r('Elastic · Ranking evaluation','https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-rank-eval','Pair each test query with relevance judgments and choose the metric and cutoff explicitly.'),
  react:r('Yao et al. · ReAct','https://react-lm.github.io/','See how observations from tools can change the next action. The paper’s benchmark results belong to its tasks and models.','Research paper and author examples'),
  reactTool:r('Inspect AI · ReAct agent','https://inspect.aisi.org.uk/react-agent.html','Inspect the tool list, stopping conditions and limits of a ReAct agent.'),
  patterns:r('Anthropic · Building effective agents','https://www.anthropic.com/research/building-effective-agents','Compare prompt chaining, routing, parallel work and a coordinator that delegates subtasks.','Practitioner design guidance'),
  mcp:r('MCP · Tools, July 2026 revision','https://modelcontextprotocol.io/specification/2026-07-28/server/tools','Inspect a tool name and input schema. The server still needs to authorize the caller and the operation.','Protocol specification'),
  a2a:r('A2A · Life of a task','https://a2a-protocol.org/latest/topics/life-of-a-task/','Follow the task ID and status when responsibility passes to another agent. The receiving service retains its own authority.','Protocol documentation'),
  context:r('Anthropic · Context engineering','https://www.anthropic.com/research/effective-context-engineering-for-ai-agents','Compare retrieval, compaction and structured notes when a long case no longer fits in active context. Inspect which evidence survives.','Practitioner design guidance'),
  memory:r('LangGraph · Memory','https://docs.langchain.com/oss/python/concepts/memory','Separate a conversation checkpoint from namespaced facts, past episodes and procedures.'),
  interrupts:r('LangGraph · Interrupts','https://docs.langchain.com/oss/python/langgraph/interrupts','Inspect what runs again when an interrupted task resumes and where a write needs an operation key.'),
  rrf:r('Elastic · Reciprocal rank fusion','https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion','Combine lexical and vector rankings. Check claim support and access separately.'),
  ocrSource:r('Inspect the OCR workflow on GitHub',gist+'snippets/document-evidence-extraction/0.1.1/README.md','Follow a captured page through extraction and recovery after an interruption.','Pinned public source'),
  ocrQuality:r('Tesseract · Image quality','https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html','Check skew, scale and page segmentation before accepting a field read from a scan.'),
  tenure:r('IETF · OAuth token exchange','https://www.rfc-editor.org/rfc/rfc8693.html','Distinguish the subject and acting service from the person who approves the action.','Protocol specification'),
  scoped:r('LIMS/ELN · Process-local workbench',enterprise+'docs/golden-specimen-workbench.md','Follow an administrative operation through a scoped interface to a resulting record. The example uses a temporary record store.','Pinned public operational example'),
  ingress:r('Inspect the ingress receipt model',gist+'snippets/instrument-ingress-integrity/0.1.0/README.md','Separate one delivery attempt, a logical event and the source bytes. A duplicate delivery can have its own receipt.','Pinned public source'),
  inflight:r('Go · singleflight','https://pkg.go.dev/golang.org/x/sync/singleflight','Join a duplicate operation while it is running. The key must include the caller’s effective access scope and source version.'),
  prefix:r('vLLM · Automatic prefix caching','https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/','Reuse processing of a common prefix. Generation still runs for the new answer.'),
  cache:r('IETF · HTTP caching','https://www.rfc-editor.org/rfc/rfc9111.html','Inspect the freshness and reuse rules for a stored response. Private answers also require current authorization.','Protocol specification'),
  pending:r('Pending work by tenant · PostgreSQL','https://kindlight.io/snippets/postgresql-pending-outbox-query/0.1.0/','Inspect the SQL for pending work by tenant. Inspect the tenant join and zero-work rows before comparing performance.','Public runnable example'),
  classifier:r('scikit-learn · Tune the decision threshold','https://scikit-learn.org/stable/modules/classification_threshold.html','Choose a queue threshold using held-out cases and the cost of a missed urgent case.'),
  boost:r('XGBoost · Categorical features','https://xgboost.readthedocs.io/en/stable/tutorials/categorical.html','Check the input schema for a tree model that uses account type.'),
  cat:r('CatBoost · Categorical transformations','https://catboost.ai/docs/en/concepts/algorithm-main-stages_cat-to-numberic','Examine how categorical values are represented using data available during training.'),
  forest:r('scikit-learn · Isolation Forest','https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html','Inspect how short isolation paths flag unusual batch observations.'),
  rcf:r('Guha et al. · Random Cut Forest','https://www.amazon.science/publications/robust-random-cut-forest-based-anomaly-detection-on-streams','Compare a streaming signal on a new event with a batch model on a fixed reference.','Original research'),
  gallery:r('Explore the AI Method Gallery source',exemplars+'collaboration/about-ai-method-gallery/index.html','Inspect the gallery’s model illustrations. They explain how signals are read and do not establish local accuracy.','Pinned public teaching example'),
  eval:r('Inspect AI · Evaluation tasks','https://inspect.aisi.org.uk/tasks.html','Identify the dataset, solver and scorer in a real evaluation harness. Check lasting changes against the resulting record.'),
  evalCode:r('Inspect AI on GitHub','https://github.com/UKGovernmentBEIS/inspect_ai','Read the implementation of an evaluation harness with tools, solvers, scoring and logs.','Public source'),
  judge:r('Zheng et al. · Judging LLM-as-a-Judge','https://papers.nips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html','Check for position and verbosity effects by changing presentation while holding factual content constant.','Original research'),
  attempts:r('Anthropic · Evaluating agents','https://www.anthropic.com/research/demystifying-evals-for-ai-agents','Distinguish success on any attempt from consistent success across repeated attempts.','Practitioner design guidance'),
  orientation:r('Inspect the benchmark orientation',exemplars+'context-canvas-project-surface/context-canvas/benchmark-orientation.html','Identify the sample, system, scorer and limits that belong with a reported score.','Pinned public teaching example'),
  reception:r('External benchmark reception skill',program+'.agents/skills/external-benchmark-reception/SKILL.md','Decide whether an external benchmark can support a reference, local probe or a new task.','Pinned public skill'),
  projection:r('Deterministic comparison report skill',comparative+'.agents/skills/deterministic-comparison-report-projection/SKILL.md','Preserve the same claim in the visible report and its machine-readable version.','Pinned public skill'),
  stage:r('GitHub · Deployment environments','https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments','Consider which deployment needs a reviewer and whether the initiator can approve it.'),
  migrationCode:r('Inspect the migration on GitHub',gist+'snippets/migration-reconciliation-cutover/0.1.0/README.md','Trace a process-local approval to a receipt after a response is lost. This model does not qualify production storage.','Pinned public source'),
  pr:r('Review the migration pull request',org+'gist-registry/pull/28','Compare the review’s precise claim, focused evidence and recoverable failure to the source package.','Public merged pull request'),
  stewardship:r('Issue chain stewardship skill',exemplars+'.agents/skills/issue-chain-stewardship/SKILL.md','Name what the next issue receives from a reviewed PR and who decides whether it is sufficient.','Pinned public skill'),
  collaboration:r('Repository collaboration cycle skill',gist+'.agents/skills/repository-collaboration-cycle/SKILL.md','Carry one scoped change, the evidence from its checks and the remaining decision to a reviewer.','Pinned public skill'),
  telemetry:r('OpenTelemetry · Traces','https://opentelemetry.io/docs/concepts/signals/traces/','Separate queue time, time to first output and completion in a minimized trace.'),
  secom:r('McCann and Johnston · SECOM','https://doi.org/10.24432/C54305','Compare the original semiconductor test records with their period totals. The July and August observations refer only to the recorded tests.','Released dataset · CC BY 4.0'),
  secomRows:r('Read the released monthly groups',exemplars+'context-canvas-project-surface/data/visualization-fidelity/secom-monthly.json','Inspect period coverage, failed tests and denominators for the rate and workload readings.','Pinned public data')
}
