const github='https://github.com/driftframestudios/'
const exemplars=github+'human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/'
const gist=github+'gist-registry/blob/12bf53f50dabfc906fa7c9fa9e4bd8c3337752c7/'
const program=github+'lims-eln-program-specification/blob/056b816eb6e20b1fe53ae1c71bbb5a75b68bd311/'
const comparison=github+'lims-eln-comparative-evidence/blob/7176d310f0c4cfc4319c8d076d67cc7fe9919a51/'

const registry=(title,path,use)=>({title,url:'https://kindlight.systems/'+path,use,standing:'Practitioner Registry'})
const skill=(title,repo,id,use)=>({title,url:repo+'.agents/skills/'+id+'/SKILL.md',use,standing:'Skill'})
const example=(title,url,use)=>({title,url,use,standing:'Repository example'})

export const paths={
  custody:[
    registry('When does a discrepancy become actionable?',
      'practitioner-probes/when-does-a-discrepancy-become-actionable-a-principal-level-probe-for-administrative-ai',
      'Check which differences in billing dates or asset values warrant a correction and who can authorize it.'),
    skill('Relational execution review',exemplars,'relational-execution-review',
      'Check whether a join to overlapping fee schedules could count the same holding twice.'),
    example('LIMS/ELN comparison reports',comparison+'README.md',
      'Borrow the report’s categories to separate formatting differences from discrepancies that change the charge.')
  ],
  claims:[
    registry('Probability of what?',
      'field-watch/field-watch-signal-room/probability-of-what-event-population-horizon-conditions-evidence',
      'Define the increase in claim cost, the eligible files and the time horizon before interpreting a risk score.'),
    skill('Controlled context comparison',gist,'controlled-context-comparison',
      'Compare two rankings on the same quarter-end files with the same number of places in the review queue.'),
    example('Investment Studio review capacity',exemplars+'collaboration/native-investment-studio/people-capacity.mjs',
      'Use the Studio’s session totals to estimate staff time when several people review the same claim.')
  ],
  receipts:[
    registry('Human confirmation of vehicle readings',
      'context-canvas-site-readings-enterprise-systems-change-human-judgment-and-recoverable-practice/funding-a-field-inspection-platform-in-recoverable-stages-bridge-first-then-native/human-confirmed-assistance-vin-odometer-and-canada-market-evidence',
      'Adapt the vehicle inspection example by showing a dispatcher the source image alongside the proposed shipment ID.'),
    skill('PDF evidence sampling',gist,'pdf-evidence-sampling',
      'Choose the page and crop that let a reviewer resolve an uncertain digit on a scanned delivery receipt.'),
    example('Document evidence extraction',gist+'snippets/document-evidence-extraction/0.1.1/README.md',
      'Trace how the OCR example preserves the original capture and recovers after an interrupted update.')
  ],
  knowledge:[
    registry('Retrieval and vector stores',
      'practitioner-probes/practitioner-probes-ai-systems-vanilla/retrieval-vector-store-rag-ai-systems-vanilla-practitioner-probes',
      'Check whether a passage still points to the right policy version after the search index changes.'),
    skill('Source authority mapping',exemplars,'source-authority-mapping',
      'Identify which policy governs the answer and which copies need to change when its owner updates it.'),
    example('Citation Atlas lookup',exemplars+'.agents/skills/citation-atlas-selection/scripts/lookup.py',
      'Inspect how a local lookup distinguishes an exact record key from an ambiguous title.')
  ],
  software:[
    registry('Verification under AI assistance',
      'practitioner-probes/practitioner-probes-cross-cutting/cross-cutting-verification-under-ai-assistance',
      'Name the behavior a reviewer needs to verify independently when a coding agent proposes both a change and its tests.'),
    skill('External benchmark reception',program,'external-benchmark-reception',
      'Decide which public coding tasks resemble work in this repository and which claims still need a local test.'),
    example('Investment Studio import tests',exemplars+'tests/native-investment-studio/exchange.test.mjs',
      'See how a test makes an earlier file finish loading late and checks that the newer preview stays in place.')
  ],
  manufacturing:[
    registry('From source to representation and review',
      'core-architectures-orientation-index/provenance-bearing-representation-pipeline-source-transformation-review-and-return',
      'Trace a defect flag back through image preprocessing to the original frame and the inspector’s decision.'),
    skill('Visualization question routing',gist,'visualization-question-routing',
      'Choose whether to show the share of units flagged or the number of units awaiting inspection.'),
    example('SECOM semiconductor test records',exemplars+'context-canvas-project-surface/data/visualization-fidelity/secom-monthly.json',
      'Use the monthly test totals to compare failure rates with review volume, keeping this comparison separate from camera accuracy.')
  ],
  service:[
    registry('Handoffs that preserve context',
      'field-watch/field-watch-signal-room/portable-context-closure-handoffs-that-work-without-hidden-context',
      'Decide which facts and open questions the next team needs and which customer details must stay with the original team.'),
    skill('Bounded support routing',exemplars,'bounded-support-routing',
      'Give a specialist a clear request, the actions they can take and a point at which to return the case.'),
    example('Service request and receipt states',exemplars+'visual-fidelity-contracts/labs/service-boundary-lab/service-boundary-model.js',
      'Inspect how the example tracks a request timeout separately from a committed action and its receipt.')
  ],
  procurement:[
    registry('Source authority and access',
      'field-watch/field-watch-signal-room/source-authority-access-mapping-evidence-coverage-before-synthesis',
      'Check which supplier document supports each comparison and whether an amendment supersedes the original offer.'),
    skill('Semantic table design',exemplars,'semantic-table-design',
      'Keep the supplier, requirement, unit and evidence attached to each row when someone exports the comparison.'),
    example('Missing, cleared and zero values',gist+'snippets/typed-absence-and-wire-shape/0.1.0/README.md',
      'Adapt the JSON update example to distinguish a supplier’s omitted price from an explicit zero or a withdrawn entry.')
  ],
  infrastructure:[
    registry('Declared state and running state',
      'practitioner-probes/practitioner-probes-cross-cutting/cross-cutting-declared-state-running-state',
      'Check the version serving live requests against the intended configuration before declaring a rollback complete.'),
    skill('Typed error and recovery contracts',gist,'typed-error-recovery-contracts',
      'Distinguish a rejected change from an uncertain outcome so the operator knows when to check live state before retrying.'),
    example('Migration reconciliation and cutover',gist+'snippets/migration-reconciliation-cutover/0.1.0/README.md',
      'Inspect how the in-memory example ties approval to an exact migration report and a recovery plan.')
  ]
}
