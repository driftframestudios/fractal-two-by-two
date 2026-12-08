import {technology} from './technology.mjs'

export const readingNames=['Activity','Method','Tool','Check','Evidence','Owner']

export function activityReadings([activity,term,id,context],example) {
  if(example) {
    const [work,method,tool,check,evidence,owner,action,probe]=example.values
    const details=[action,action+' '+example.fit,example.fit,probe,
      'Use this evidence to answer the question below. '+probe,
      'This role is responsible for the check in this example. '+probe]
    return [work,method,tool,check,evidence,owner].map((title,i)=>({
      title,label:readingNames[i],context:details[i]
    }))
  }
  const tool=technology[id], r=readingByMethod[id]
  return [
    {title:activity,context},
    {title:term,context},
    {title:tool.name,context:tool.fit,label:'Tool'},
    {title:r.check,context:r.verify,label:'Check'},
    {title:r.evidence,context:r.inspect,label:'Evidence'},
    {title:r.owner,context:r.act,label:'Owner'}
  ]
}

// These roles are examples; each team can assign the work to someone appropriate.
export const readingByMethod = {
  rules: {
    check:'Rule boundary', evidence:'Policy version', owner:'Policy owner',
    verify:'Try a boundary case and a case with missing inputs against the approved rule.',
    inspect:'Keep the effective rule, inputs and resulting decision together.',
    act:'A policy owner can resolve exceptions and correct the rule when needed.'
  },
  predict: {
    check:'Missed cases', evidence:'Scored outcomes', owner:'Review lead',
    verify:'Compare missed cases and false alarms at the chosen threshold on later cases.',
    inspect:'Keep the scoring date, eligible cases, threshold and observed outcomes.',
    act:'A review lead can decide whether the queue fits the team’s available time.'
  },
  detect: {
    check:'False alerts', evidence:'Observed signals', owner:'Analyst',
    verify:'Inspect unusual signals alongside known incidents and ordinary periods.',
    inspect:'Keep the signal, time window, detector version and investigation result.',
    act:'An analyst can investigate an alert and record whether it needs action.'
  },
  draft: {
    check:'Supported options', evidence:'Source passages', owner:'Decision maker',
    verify:'Check each proposed option against the source and look for missing constraints or unsupported claims.',
    inspect:'Keep the source passages, assumptions and changes made during review.',
    act:'A decision maker can question, revise or reject the options before choosing.'
  },
  retrieval: {
    check:'Relevant sources', evidence:'Source dates', owner:'Knowledge owner',
    verify:'Check that eligible results cover the question and that cited passages support each claim.',
    inspect:'Keep source identifiers, dates, access scope and the passages shown.',
    act:'A knowledge owner can resolve gaps or outdated material.'
  },
  memory: {
    check:'Current context', evidence:'Memory origin', owner:'Case owner',
    verify:'Correct a stale item and check that a resumed case uses the correction within current permissions.',
    inspect:'Keep the source, date, scope and lifetime of each retained item.',
    act:'A case owner can correct or remove information that no longer applies.'
  },
  cache: {
    check:'Fresh access', evidence:'Stored version', owner:'Service owner',
    verify:'Change a source or permission and check that the next response respects the change.',
    inspect:'Keep the source version, access scope and expiry used for the stored result.',
    act:'A service owner can set freshness limits and invalidate stale results.'
  },
  flow: {
    check:'Branch failure', evidence:'Run timeline', owner:'Workflow owner',
    verify:'Delay or fail one branch and check deadlines, partial results and cancellation.',
    inspect:'Keep the branch outcomes, elapsed times and any unresolved work.',
    act:'A workflow owner can arrange a fallback or take over a stalled task.'
  },
  durable: {
    check:'Safe resumption', evidence:'Action receipt', owner:'Operator',
    verify:'Interrupt a completed action before its reply arrives and check its receipt before retrying.',
    inspect:'Keep the checkpoint, operation identifier and observed receipt.',
    act:'An operator can reconcile an uncertain action and resume the work.'
  },
  models: {
    check:'Response time', evidence:'Workload mix', owner:'Serving lead',
    verify:'Compare response times, quality and review effort on the same request mix.',
    inspect:'Keep the workload, serving configuration, demand and measured timings.',
    act:'A serving lead can choose a route after comparing cost and performance.'
  },
  share: {
    check:'Caller scope', evidence:'Request match', owner:'Platform owner',
    verify:'Cancel one caller and check another receives the right result; separate callers with different access.',
    inspect:'Keep the request identity, source version and effective access scope.',
    act:'A platform owner can adjust which requests may share live work.'
  },
  tools: {
    check:'Quota response', evidence:'Call outcome', owner:'Integration owner',
    verify:'Exercise a slow call and a caller at its limit; distinguish a timeout from a completed action.',
    inspect:'Keep the operation, deadline, quota decision and observed outcome.',
    act:'An integration owner can adjust limits or investigate an uncertain result.'
  },
  access: {
    check:'Exact authority', evidence:'Approval record', owner:'Approver',
    verify:'Change the proposed action after review and check that the earlier approval no longer applies.',
    inspect:'Keep the approved action, resource, version and approval time.',
    act:'An authorized approver can review the specific action before it proceeds.'
  },
  isolate: {
    check:'Access boundary', evidence:'Scope decision', owner:'Data steward',
    verify:'Run the same request under different permissions and repeat after access is revoked.',
    inspect:'Keep the applicable scope and the records returned for each test identity.',
    act:'A data steward can investigate an unexpected disclosure and correct access.'
  },
  judge: {
    check:'Grader agreement', evidence:'Rubric and verdict', owner:'Evaluation lead',
    verify:'Compare grader verdicts with independent human judgments and inspect disagreements.',
    inspect:'Keep the rubric, cited support, verdict and reviewer judgment.',
    act:'An evaluation lead can revise the rubric or route uncertain cases to a person.'
  },
  release: {
    check:'Recovery signal', evidence:'Release revision', owner:'Release lead',
    verify:'Replay a known failure and check the resulting state before widening the rollout.',
    inspect:'Keep the revision, test results, rollout scope and agreed pause signal.',
    act:'A release lead can pause or reverse the change when the signal appears.'
  },
  benchmark: {
    check:'Matched cases', evidence:'Trial conditions', owner:'Test lead',
    verify:'Compare configurations on the same cases and inspect exclusions and failed trials.',
    inspect:'Keep the cases, versions, permissions, scoring rule and trial results.',
    act:'A test lead can interpret differences and request a fairer comparison.'
  },
  workload: {
    check:'Period coverage', evidence:'Counts and dates', owner:'Operations lead',
    verify:'Check which records and dates are included before comparing rates or case volumes.',
    inspect:'Keep the period boundaries, number tested and number of failures.',
    act:'An operations lead can estimate review demand using the actual case mix.'
  },
  harness: {
    check:'Final state', evidence:'Execution trace', owner:'Test maintainer',
    verify:'Check the stored result independently when a run reports success, then reset the environment.',
    inspect:'Keep the fixtures, permissions, trace and observed final state.',
    act:'A test maintainer can investigate failed checks and repair the test environment.'
  },
  handoff: {
    check:'Next decision', evidence:'Case history', owner:'Receiving owner',
    verify:'Check that the next person can see what happened, what remains uncertain and what decision is needed.',
    inspect:'Keep the goal, evidence, completed actions, receipts and open questions together.',
    act:'A receiving owner can confirm access, inspect the history and decide how to continue.'
  },
  baseline: {
    check:'Same work', evidence:'Comparison results', owner:'Process owner',
    verify:'Compare both approaches on the same cases, including corrections and review time.',
    inspect:'Keep the case mix, outcomes, missed cases and time spent for each approach.',
    act:'A process owner can decide whether the change improves the work that matters.'
  },
  labor: {
    check:'Review time', evidence:'Paid hours', owner:'Review manager',
    verify:'Compare required checking hours with funded time and include escalation separately.',
    inspect:'Keep the monthly volume, checking pace, hourly cost and funded hours.',
    act:'A review manager can arrange coverage or adjust the planned workload.'
  }
}
