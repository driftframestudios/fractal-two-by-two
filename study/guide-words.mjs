export const tours = [
  {
    id: 'areas',
    question: 'How do I compare decision areas?',
    steps: [
      { id: 'openAreas', title: 'Open the area list', caption: 'Use the arrows to step through areas, or open All areas and choose a question. The list stays open as the cube turns.' },
      { id: 'models', title: 'Explore model choices', caption: 'Compare response time with daily volume in Model strategy and cost. The check mark follows your choice.' },
      { id: 'data', title: 'Explore the context', caption: 'Compare a stable policy with a record that changes throughout the day in Data and context.' },
      { id: 'grounding', title: 'Find a deeper question', caption: 'Retrieval and grounding has its own choices. The same area list reaches it directly.' }
    ]
  },
  {
    id: 'release',
    question: 'How can a team check a software change?',
    steps: [
      { id: 'delivery', title: 'Open the delivery decision', caption: 'Software delivery and change control asks how the team can review and reverse a change.' },
      { id: 'review', title: 'Review the results', caption: 'Open “Review the result.” A reviewer can read the checks, replay a case or compare versions.' },
      { id: 'pin', title: 'Keep an option in view', caption: 'Select “Inspect the run.” Its check mark shows which explanation you’re reading. Choose “Replay a case” to switch.' },
      { id: 'implementation', title: 'Explore a release tool', caption: 'The shallow panel shows one example. Choose a tile to see how GitHub Actions runs checks or asks for approval before deployment.' },
      { id: 'harness', title: 'Compare an evaluation tool', caption: 'Inspect AI can replay a task and score the resulting record. If an agent says it saved a change, check the record itself.' }
    ]
  },
  {
    id: 'work',
    question: 'How much time might checking replies take?',
    steps: [
      { id: 'basis', title: 'Check an AI reply', caption: 'AI drafts an answer. A person checks the details before sending the reply.' },
      { id: 'rack', title: 'Open Human work', caption: 'The example starts with 10,000 replies checked a month at 20 replies per paid hour.' },
      { id: 'slower', title: 'Try a different pace', caption: 'Change the example to 16 replies checked per paid hour and keep the change as a draft.' },
      { id: 'estimate', title: 'Read the change', caption: 'The team needs 125 more paid hours each month. At $100 an hour, the monthly estimate rises from $50,000 to $62,500.' }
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
  manual: 'Explore step by step',
  takeover: 'Explore on my own',
  rejoin: 'Show this step',
  adopt: 'Use this example…',
  close: 'Close Guide',
  paused: 'Tour paused.',
  restored: 'Your previous setup is restored.',
  progress: (current, total) => `Step ${current} of ${total}`,
}
