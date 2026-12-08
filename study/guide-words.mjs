export const tours = [
  {
    id: 'areas',
    question: 'How do I compare decision areas?',
    steps: [
      { id: 'openAreas', title: 'Open the area list', caption: 'Use the arrows or choose a question in All areas. The list stays open as the cube turns.' },
      { id: 'models', title: 'Explore model choices', caption: 'These options give live answers. Choose a highlighted square or Turn to see the work involved.', action: 'Turn', target: '.rig [data-square=call],.rig [data-square=reserve]' },
      { id: 'slice', title: 'Read the top row', caption: 'Occasional calls can use on-demand service. Reserving capacity means planning for peak demand.', action: 'Turn back', target: '.rig [data-square=call],.rig [data-square=reserve]' },
      { id: 'restoreSlice', title: 'Compare the options', caption: 'The check mark stays on Reserve capacity. Turning a row changes what you can read about the choice.' },
      { id: 'data', title: 'Explore the context', caption: 'Compare a stable policy with live records. Combine records when the answer depends on several current sources.' },
      { id: 'grounding', title: 'Find a deeper question', caption: 'Retrieval and grounding asks which sources support an answer. Here the team needs precise matches within a filtered set.' }
    ]
  },
  {
    id: 'release',
    question: 'How can a team check a software change?',
    steps: [
      { id: 'delivery', title: 'Open the delivery decision', caption: 'Select “Review the result” to see how a reviewer checks a change before release.', target: '[data-square=reviewChange]' },
      { id: 'review', title: 'Review the result', caption: 'Select “Inspect the run” to keep its explanation in view while you compare the other activities.', target: '[data-point=release]' },
      { id: 'pin', title: 'Inspect the run', caption: 'The check mark holds this reading in place. Select “Inspect the run” again to see the release checks.', target: '[data-point=release],[data-dive]' },
      { id: 'implementation', title: 'Explore a release tool', caption: 'GitHub Actions can run checks on a change. A deployment job can wait for a reviewer’s approval.' },
      { id: 'harness', title: 'Compare an evaluation tool', caption: 'Inspect AI can replay a task and score the resulting record. If an agent says it saved a change, check the record itself.' }
    ]
  },
  {
    id: 'work',
    question: 'How much time might checking replies take?',
    steps: [
      { id: 'basis', title: 'Check an AI reply', caption: 'AI drafts an answer. A person checks it before sending. Select “Review together” to estimate that work.', target: '[data-square=review]' },
      { id: 'rack', title: 'Open Human work', caption: 'The team checks 10,000 replies a month at 20 per paid hour. Try 16 per hour to see how staffing changes.', action: 'Try 16', target: '[data-do=preset]' },
      { id: 'slower', title: 'Try a different pace', caption: 'At 16 replies per paid hour, the same workload takes 625 hours a month. The slower pace is a draft.' },
      { id: 'estimate', title: 'Read the change', caption: 'At $100 an hour, 125 extra paid hours raise the monthly estimate from $50,000 to $62,500.' }
    ]
  }
]

export const guideWords = {
  title: 'Explore with the Guide',
  introduction: 'Choose a question and follow it through an example. You can return to your setup at any point.',
  questions: 'Choose a question',
  playhead: 'Guide progress',
  start: 'Watch walkthrough',
  select: 'Questions',
  options: 'More',
  replayStep: 'Replay step',
  actions: {engineering:'Return to Engineering guide',setup:'Return to scenario preview',cost:'Return to Cost and funding'},
  scenario: (name, policy) => name + ' · ' + policy,
  practice: 'Try a row turn',
  path: 'Explore this decision path',
  exit: 'Exit Guide and return to my setup',
  move: 'How to move the cube',
  play: 'Play',
  demo: 'Guide example',
  continueHere: 'Try it myself',
  back: 'Back',
  forward: 'Next',
  unavailable: 'This step could not open. Try it again or move to another step.',
  restart: 'Replay',
  pause: 'Pause',
  resume: 'Resume',
  done: 'Done',
  restore: 'Return to my setup',
  manual: 'Step by step',
  takeover: 'Explore on my own',
  rejoin: 'Show this step',
  rejoinShort: 'Rejoin',
  adopt: 'Use this example…',
  close: 'Close Guide',
  paused: 'Tour paused.',
  restored: 'Your previous setup is restored.',
  progress: (current, total) => `Step ${current} of ${total}`,
}
