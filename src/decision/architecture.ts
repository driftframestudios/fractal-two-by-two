export const ruleArchitecture = {
  id: 'audited-procedure', title: 'Rules with an exception queue',
  condition: 'Use a written procedure when each step can be specified and checked against an example.',
  mechanism: 'Run a versioned decision table, record which row matched and route unmatched cases to a reviewer.',
  alternative: 'A reviewer handles every case while the procedure is changing.',
  owner: 'The process owner approves rule changes. The review lead owns exceptions.',
  risk: 'A stale rule can repeat the same error across a batch.',
  checkpoint: 'Before release, replay a boundary case and a known exception. After release, sample the routed cases.',
  evidence: 'Keep the rule version, matched row, reviewed exceptions and the reviewer’s decision.'
} as const
export function architectureFor(pair: string, outcome?: string) {
  return pair === 'task' && (outcome === 'rules' || outcome === 'audit') ? ruleArchitecture : undefined
}
