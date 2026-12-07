# Adjustable 2×2

**Where would AI help, and who would check its work?** Turn the cube to explore a decision, open a choice and see how a change affects the people doing the work.

## Run the site

Use Node 22.23.5 and its bundled npm 10.9.9. With nvm, run `nvm install` from the repository root.

```sh
npm ci
npm run dev
```

The development site opens at [the web root](http://localhost:5173/) and serves the [learning page](http://localhost:5173/learn.html) directly. Use the same root mount for production.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Open [the built preview](http://localhost:4173/). With Chrome installed, run `npm run test:browser` in another terminal. Set `CHROME_PATH` to select a Chrome executable.

For the standalone study, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the cube](http://127.0.0.1:8000/study/) or [the learning page](http://127.0.0.1:8000/study/learn.html). The prototype runs locally with the examples included here.

## Try a decision

Open **Guide** to compare decision areas, check a software change or see how review time affects cost. Choose a question to step through it or **Watch walkthrough** to play the sequence. Take over at any point. **Return to my setup** brings back your choice and any unfinished edits.

- **Workspace** opens on **Who checks the work?** Select **Review together**, then **Find sources**. Open **Technical details** to see how Elasticsearch combines rankings. Choose **Open cube** to compare that search with a direct lookup and see how to check the result. Back restores your choice.
- **Turn a slice** by dragging across a square or choosing a row or column. The labels change from decisions to activities, technical terms and example tools. **Separate** reveals the solid pieces. To move a decision with its conditions, select a named axis or **Swap axes**. **Read the matrix** shows the same choices as a table.
- **Human work** starts with 10,000 reviews a month at $100 per paid hour. Change the pace from 20 to 16. That adds about 125 paid hours and $12,500 a month. Apply the change or restore the previous estimate with Undo.
- **Showcase** enlarges the current cube or flat square. Swipe to turn the cube. Select a block to show its reading. **Controls** puts adjustments below the picture. **Save image** creates a PNG, with an optional question and axes.

Open **All areas** and pick several questions. The list stays open while the cube turns. On a phone, swipe through the cards or use the arrows. Try **Software delivery and change control → Review the result → Review results**. The reading stays pinned as you pass over **Replay a case**. Choose that block to examine an evaluation harness.

## Continue the work

The [product plan](docs/decision-engine.md) covers the full catalog, rule builder, briefing and hosted sandbox. Start with the [decision catalog](https://github.com/driftframestudios/fractal-two-by-two/issues/2). To attach a React tool to the running scene, use [the production integration](docs/maintainer-runbook.md#attach-a-production-tool).

The [maintainer runbook](docs/maintainer-runbook.md#check-the-build) explains the Chrome check and how to get a checked preview from GitHub Actions.

- [How the Guide works](docs/research/guide.md) · [Showcase and snapshots](docs/research/showcase.md) · [Opening a block and returning](docs/research/zoom-and-return.md)
- [Technical field guide](docs/technical-field-guide.md) · [Method comparisons](docs/research/method-shelf.md) · [Evidence and benchmarks](docs/research/evaluation-evidence.md)
- [Decision axes and alternatives](docs/decision-axes.md) · [Interaction and accessibility review](docs/research/interaction-review.md)
- [How the cube turns and opens](docs/cube-experience.md) · [How to read an estimate](docs/decision-brief.md)
- [Learning and glossary](docs/learning-and-glossary.md) · [Renderer and code choices](docs/research/architecture.md)
- [Type and writing](docs/research/typography.md) · [Color and controls](docs/research/visual-direction.md)
- [Planned work](docs/backlog.md) · [Working guidance](AGENTS.md) · [Maintainer runbook](docs/maintainer-runbook.md)
