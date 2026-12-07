import {site} from './identity.mjs'
// Stable area keys keep a saved decision independent of its wording.
export const credit = 'Created by Vikrant Varun Kudesia · Driftframe Studios. Developed with Codex.'

const axis = (id, label, first, last) => ({id, label, endpoints:[first, last]})
const high = ['high', 'High'], low = ['low', 'Low']
const volume = axis('volume', 'Daily request volume', low, high)
const impact = axis('impact', 'Error blast radius', high, low)
const determinism = axis('determinism', 'Determinism', high, low)
const verification = axis('verification', 'Verification effort', high, low)

export const swatches = ['tiffany', 'cobalt', 'gold', 'coral']

export const areas = {
  use: {
    label:'AI use cases', short:'Use cases', prompt:'Who checks the work?',
    x:determinism, y:verification,
    cells:{high:{high:'audit', low:'lead'}, low:{high:'rules', low:'review'}},
    choices:{
      rules:['Use rules', 'The steps are predictable and the result is easy to check. Apply the rule and send exceptions to a person.'],
      review:['Review together', 'Several answers could work, and a person can check the details quickly. AI drafts a reply. The reviewer checks it before sending.', 'model'],
      audit:['Audit the rule', 'The steps are predictable. Keep evidence of each step so a reviewer can investigate a result that is hard to check.'],
      lead:['A person decides', 'Several answers could work, and checking one takes judgment. AI can organize the evidence. A person weighs the tradeoffs and chooses what to do.']
    }
  },
  model: {
    label:'Model strategy and cost', short:'Models', prompt:'How quickly does an answer need to arrive?',
    x:volume, y:axis('latency','Latency sensitivity',['now','Live'],['later','Batch']),
    cells:{now:{low:'call',high:'reserve'}, later:{low:'batch',high:'group'}},
    choices:{
      batch:['Run a batch', 'Put occasional work in the next scheduled run.'],
      call:['Pay per call', 'Use an on-demand service for occasional requests that need a prompt answer.', 'data'],
      group:['Group batches', 'Group recurring work by deadline. Check the release plan when the routing changes.', 'delivery'],
      reserve:['Reserve capacity', 'Compare steady demand with the cost of dedicated capacity before committing.', 'scale']
    }
  },
  scale: {
    label:'Performance and scale', short:'Scale', prompt:'What happens when demand spikes?',
    x:axis('fanout','Calls per task',['few','Few'],['many','Many']),
    y:axis('overlap','Query overlap',['same','Repeated'],['unique','Distinct']),
    cells:{same:{few:'share',many:'coalesce'}, unique:{few:'budget',many:'protect'}},
    choices:{
      budget:['Set a budget', 'Limit the work each distinct request can start.'],
      share:['Share results', 'Reuse a stored answer within its access scope and freshness window.'],
      coalesce:['Share live work', 'Let matching requests in the same access scope wait for one operation already in progress.'],
      protect:['Protect capacity', 'Set per-group limits so a surge in parallel work leaves capacity for other groups.', 'access']
    }
  },
  data: {
    label:'Data and context', short:'Context', prompt:'How current must the answer be?',
    x:axis('freshness','Source state',['static','Stable'],['live','Live']),
    y:axis('synthesis','Synthesis depth',['many','Multiple'],['one','Single']),
    cells:{many:{static:'brief',live:'combine'}, one:{static:'snapshot',live:'lookup'}},
    choices:{
      snapshot:['Use a snapshot', 'Use a dated source when its contents change slowly.'],
      brief:['Prepare a brief', 'Summarize the approved material and keep its sources attached.'],
      lookup:['Look up sources', 'Find a record the reader can access and show when it was last updated.', 'retrieval'],
      combine:['Combine records', 'Bring available evidence together, show its dates and flag any conflicts.']
    }
  },
  eval: {
    label:'Evaluation and monitoring', short:'Evaluation', prompt:'How will the team catch a problem?',
    x:axis('tolerance','Error tolerance',['some','Some'],['strict','Strict']),
    y:axis('feedback','Feedback window',['gate','At release'],['later','Offline']),
    cells:{gate:{some:'replay',strict:'stage'}, later:{some:'sample',strict:'trace'}},
    choices:{
      sample:['Sample answers', 'Review representative examples against the intended task.'],
      replay:['Replay examples', 'Run known cases before release to see which answers changed.'],
      trace:['Trace outcomes', 'Investigate failures in depth and assign an owner to follow the effect of each decision.'],
      stage:['Stage a release', 'Require the critical checks to pass, then start with a limited rollout and a reason to pause.', 'delivery']
    }
  },
  access: {
    label:'Access and approvals', short:'Access', prompt:'Who can approve the action?',
    x:axis('operation','Action authority',['read','Read'],['write','Change']),
    y:axis('recovery','Recovery effort',['hard','High'],['easy','Low']),
    cells:{hard:{read:'limit',write:'approve'}, easy:{read:'record',write:'preview'}},
    choices:{
      record:['Read a record', 'Check access and return the requested public or low-sensitivity record.'],
      limit:['Limit data access', 'Disclosure could have lasting consequences. Enforce access and return only what the task requires.', 'governance'],
      preview:['Preview an edit', 'Show the proposed change, verify permission and provide a way to undo it.'],
      approve:['Ask for approval', 'An authorized reviewer checks the specific change before it takes effect.']
    }
  },
  retrieval: {
    parent:'data', label:'Retrieval and grounding', short:'Retrieval', prompt:'What supports this answer?',
    x:axis('filter','Metadata scope',['filtered','Filtered'],['broad','Broad']),
    y:axis('objective','Retrieval priority',['precision','Precision'],['recall','Recall']),
    cells:{precision:{filtered:'cite',broad:'rank'}, recall:{filtered:'filter',broad:'find'}},
    choices:{
      find:['Find sources', 'Search widely within the permitted collection and keep likely matches for review.'],
      cite:['Find precise matches', 'Search the chosen sources. Check how many of the top results are relevant, then verify that each citation supports the answer.'],
      filter:['Filter first', 'Search eligible records in the requested category and include close matches.'],
      rank:['Rank and verify', 'Rank eligible passages, then verify the strongest matches against the claim.']
    }
  },
  governance: {
    parent:'access', label:'Data governance and isolation', short:'Governance', prompt:'Which records belong in this task?',
    x:axis('isolation','Access scope',['shared','Shared'],['record','Per record']),
    y:axis('trust','Source trust',['unknown','Unverified'],['known','Reviewed']),
    cells:{unknown:{shared:'inspect',record:'isolate'}, known:{shared:'policy',record:'scope'}},
    choices:{
      policy:['Share a policy', 'Provide the same approved guidance to the teams allowed to see it.'],
      inspect:['Inspect input', 'Review submitted material as data before sharing the result.'],
      scope:['Scope the query', 'Enforce access to each record at the data source.'],
      isolate:['Isolate the work', 'Keep processing, caches and outputs inside the authorized boundary. Treat incoming content as data.']
    }
  },
  delivery: {
    parent:'eval', label:'Software delivery and change control', short:'Delivery', prompt:'Can the team review and reverse this change?',
    x:axis('coupling','Change coupling',['single','Separate'],['linked','Linked']),
    y:axis('reviewOrder','First review',['human','Person'],['checks','Checks']),
    cells:{human:{single:'split',linked:'plan'}, checks:{single:'reviewChange',linked:'join'}},
    choices:{
      split:['Split the work', 'Isolate a change a person can review, ship and roll back independently.'],
      reviewChange:['Review the result', 'Read the automated evidence, then check the changed behavior.'],
      join:['Test the join', 'Exercise the boundary between services and review the results together.'],
      plan:['Plan a rollout', 'Map dependencies with the owners and agree on a signal for reversal.']
    }
  }
}

// A comparison owns its recommendations. Changing the words on an old grid would misstate the decision.
export const comparisons = {
  task:areas.use,
  workload:{
    ...areas.use, prompt:'How much review can the team sustain?', x:volume,
    cells:{high:{low:'specialist',high:'route'}, low:{low:'spot',high:'automate'}},
    choices:{
      specialist:['Ask an expert', 'Set aside expert time for each infrequent decision that takes effort to verify.'],
      route:['Route exceptions', 'Separate cases a rule can check and staff the harder queue before increasing volume.'],
      spot:['Check each draft', 'Review occasional drafts as they arrive. Track how much time each takes.'],
      automate:['Check at scale', 'Automate repeatable checks, then sample the results for missed errors.']
    }
  },
  risk:{
    ...areas.use, prompt:'What happens if the answer is wrong?', y:impact,
    cells:{high:{high:'trace',low:'decide'}, low:{high:'rule',low:'suggest'}},
    choices:{
      trace:['Trace each step', 'Keep the rule and its inputs available for an independent check before release.'],
      decide:['Ask for approval', 'Let a person weigh the consequences and authorize the final action.'],
      rule:['Run the rule', 'Use a repeatable procedure and let someone correct a local error.'],
      suggest:['Offer a draft', 'Let a person edit a suggestion before sharing it.']
    }
  },
  exposure:{
    ...areas.use, prompt:'Where would an error spread?', x:volume, y:impact,
    cells:{high:{low:'signoff',high:'gate'}, low:{low:'trial',high:'sampleBatch'}},
    choices:{
      signoff:['Review each case', 'Ask the owner to sign off on occasional high-impact actions.'],
      gate:['Limit rollout', 'Start with a small group and pause when a serious error appears.'],
      trial:['Try a draft', 'Start with a small, easily corrected task.'],
      sampleBatch:['Watch a sample', 'Sample routine results and give the team a practical way to correct a batch.']
    }
  }
}

export const words = {
  facet:['','Activity','Technology','Example tool','Activity','Activity'],
  transpose: 'Swap axes', breakdown:'Read the matrix', compareBy:'Compare by',
  compareLabels:{task:'Determinism and verification effort', workload:'Daily request volume and verification effort', risk:'Determinism and error blast radius', exposure:'Daily request volume and error blast radius'},
  previewChoice:'Choose a square to compare conditions.', row:'Rows', column:'Columns',
  colOrder:'Left to right', rowOrder:'Top to bottom', matrix:'Decision matrix', swap:'Reverse order',
  announceAxis:(name, first, last) => name + ' from ' + first + ' to ' + last,
  axisHelp:'Press a labeled edge to reverse its order. Swap axes exchanges the rows and columns. Compare by gives the first face a different question.',
  all: 'All areas', previous: 'Previous decision area', next: 'Next decision area',
  compare: 'Time checking replies', same: 'Hours checking replies stay the same.',
  sameCost: 'Monthly cost is about the same.',
  costPending: time => time + ' per month. Enter the hourly cost to estimate the monthly cost.',
  costChange: (amount, direction) => amount + (direction > 0 ? ' more' : ' less') + ' a month',
  moreTime: (hours, direction) => hours + (direction > 0 ? ' more' : ' fewer') + (hours === '1' ? ' paid hour' : ' paid hours') + ' a month',
  jump: 'Jump to an area', source: 'Kindlight practitioner examples',
  product: site.title, area: 'Decision area', select: 'Selected', look: 'Inspecting',
  turn: ['Show the face on the left', 'Show the face on the right', 'Show the top face', 'Show the bottom face'],
  guide: 'Guide', guideLoading: 'Opening the Guide…',
  guideUnavailable: 'The Guide couldn’t open. Your current choice is still available.', retry: 'Try again', present:'Showcase', exit:'Workspace', controls:'Controls',
  showcaseHint:'See the cube or square on its own. Swipe to turn the cube and select a block to see the reading.',
  hideReading:'Hide reading', deeper:'Open cube', save:'Save image', labeled:'Include question and axes',
  exportError:'The picture could not be saved. Keep this view open and try again.',
  exportChanged:'The view changed while the picture was being prepared. Let the cube settle, then save again.',
  saved:'Snapshot ready', showControls:'Showcase controls', return:'Back', ideas:'Switch labels',
  saving:'Preparing image…', rotate:'Turn the cube',
  close: 'Close', undo: 'Undo',
  rows: 'Swap rows', cols: 'Swap columns', view: 'Appearance',
  modes: { dark: 'Dark', light: 'Light', contrast: 'High contrast' },
  guideBody: 'Choose a square to open its activity cube. Turn a row for the method, example tool and check. Turn a column for evidence and an owner. Four turns bring the same side back. Choose an activity to keep its explanation in view. Select a different tile to change the reading. Choose See implementation and checks to open the final panel. Each tile changes the reading in place. Back returns to your activity. In Showcase, swipe to turn the cube or use Controls.',
  learn: 'Learning & developer docs',
  work: 'Human work', sample: 'Checking AI replies', apply: 'Apply', cancel: 'Cancel',
  rack:'Time and cost to check AI replies', previousControl:'Previous control', nextControl:'Next control',
  rateStep:n => '$' + n + ' steps', paceStep:n => n === 1 ? '1 at a time' : 'Steps of ' + n,
  hourlyRate:n => '$' + n.toLocaleString('en-US') + ' per paid hour',
  hourlyPace:n => n.toLocaleString('en-US') + (n === 1 ? ' reply checked' : ' replies checked') + ' per paid hour',
  monthlyReviews:n => n.toLocaleString('en-US') + (n === 1 ? ' reply checked' : ' replies checked') + ' per month',
  fader:'Adjust monthly volume',
  rate: 'Cost per paid hour ($)', pace: 'Replies checked per paid hour', monthly: 'Replies checked per month',
  preview: 'Preview', needPace: 'Enter how many replies a person can check in a paid hour. Use a number above zero.',
  needAmount: 'Enter zero or a positive amount.', small: 'Under $1', smallTime: 'Under 1 hour',
  square: 'Square view', cube: 'Cube view', use: 'Choose this option',
  trySlower: 'Try 16 per hour',
  areaChanged: label => 'Now showing ' + label + '.',
  open: label => 'Explore ' + label, home: label => 'Back to ' + label,
  perMonth: sum => sum + ' / month', perReview: sum => sum + ' per reply checked',
  reading: (hours, amount) => hours + ' · ' + amount + ' per month',
  time: n => n + (n === '1' ? ' hour' : ' hours'),
  status: (outcome, message) => outcome + '. ' + message
}

const whole = new Intl.NumberFormat('en-US', {maximumFractionDigits: 0})
const cost = value => value > 0 && value < 1 ? words.small : '$' + whole.format(value)

/** @param {{rate: number, pace: number, monthly: number}} values */
export function estimate({rate, pace, monthly}, descriptor) {
  if (!Number.isFinite(monthly) || monthly < 0 || monthly>Number.MAX_SAFE_INTEGER) return {invalid:words.needAmount}
  if (!Number.isFinite(pace) || pace <= 0 || pace>Number.MAX_SAFE_INTEGER) return {invalid:words.needPace}
  const hours = monthly / pace
  const time = hours > 0 && hours < 1 ? words.smallTime : words.time(whole.format(hours))
  if (!Number.isFinite(rate) || rate < 0 || rate>Number.MAX_SAFE_INTEGER) return {invalid:words.needAmount, time}
  const total = cost(rate * hours)
  const perTask = rate / pace
  const unit = perTask > 0 && perTask < 1
    ? cost(perTask * 1000) + ' per 1,000 ' + (descriptor ? descriptor.unit : 'replies') + ' checked'
    : descriptor ? cost(perTask) + ' per ' + descriptor.singular + ' checked' : words.perReview(cost(perTask))
  return {time, total, unit, reading: words.reading(time, total)}
}

export function timeChange(base, proposed, descriptor) {
  const delta = proposed.monthly / proposed.pace - base.monthly / base.pace
  const hours = Math.round(Math.abs(delta))
  if (!hours) return Math.abs(delta) > 0 ? 'Time checking '+(descriptor?.unit || 'replies')+' changes by under an hour a month.' : descriptor ? 'Time checking '+descriptor.unit+' stays the same.' : words.same
  return words.moreTime(whole.format(hours), delta)
}

export function reviewChange(base, proposed, descriptor) {
  if (estimate(base).invalid || estimate(proposed).invalid) return descriptor ? 'Complete the checking assumptions to compare the change.' : 'Complete the reply checking assumptions to compare the change.'
  const monthlyCost = work => work.rate * (work.monthly / work.pace)
  const delta = monthlyCost(proposed) - monthlyCost(base)
  const amount = Math.round(Math.abs(delta))
  const price = amount ? words.costChange(cost(amount), delta) : words.sameCost
  return timeChange(base, proposed, descriptor) + ' · ' + price
}
