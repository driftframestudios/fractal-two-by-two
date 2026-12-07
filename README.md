# Adjustable 2×2

**Where would AI help, and who would check its work?** Turn the cube to explore a decision, open a choice and see how a change affects the people doing the work.

## Try a decision

Start with a square on **AI use cases**. Turn the cube or open **All areas** to compare other questions. Choose a square to read the decision, then open a nested example and use Back to return. **Read the matrix** presents the same choices as a table.

- Open **Guide** to explore a question step by step or watch a walkthrough. **Return to my setup** restores your earlier choice and unfinished edits.
- Use **Rules and sharing** to read the decision for a business or engineering audience, inspect its rule, and copy a decision link or save a scenario file. Include assumptions only when they are suitable to share.
- Open **Cost and funding** to compare an operating estimate, funded capacity and proposed assumptions. A preview shows the accepted and proposed values before you apply it. Undo restores the previous edit.
- Open **Technical lab** to explore a worked case and its evidence. **Showcase** enlarges the cube or matrix for a shared screen and can save an image.

Copy the address of a view to open the same tool, Guide question or Showcase on another screen. To share the accepted decision and choose which assumptions to include, use **Rules and sharing**. See [how view links work](docs/view-links.md).

The examples use rounded estimates. Change the assumptions to see what would affect your team.

## Run the site

Use Node 22.23.5 and npm 10.9.9. With nvm, run `nvm install` from the repository root.

```sh
npm ci
npm run dev
```

Open [the site](http://localhost:5173/) or its [learning page](http://localhost:5173/learn.html). The production build serves these at `/` and `/learn.html`. The standalone study is also available at `/study/` when served from the repository.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Open [the built preview](http://localhost:4173/). With Chrome installed, run `npm run test:browser` in another terminal. Set `CHROME_PATH` to choose an executable. The [maintainer runbook](docs/maintainer-runbook.md#check-the-build) explains the checks and review artifact.

## Architecture and deployment

The opening page and cube live in `study/index.html` and `study/scene.mjs`. The TypeScript entry in `src/production` mounts the scene and loads the decision, investment and field tools when requested. `src/decision` owns scenario state, rules and interchange. `src/investment` owns estimates and proposals. `src/field` supplies the technical lab. The learning page remains readable without scripts.

The Node receiver serves the built site and an optional browser-scoped workspace backed by MySQL. A workspace lasts 24 hours from creation. Anyone using that browser profile can open it during that period. Public pages remain available when the database is unavailable. See the [hosted sandbox guide](docs/hosted-sandbox.md#run-the-production-receiver) for environment variables, database privileges, setup, cleanup and recovery.

For GoDaddy Node Hosting, a human operator uploads the separate setup and ordinary source ZIPs built from the accepted revision, configures the receiving environment, and performs the installation and publication checks described in the [hosting guide](docs/hosted-sandbox.md#install-verify-and-recover). The receiving host's Node and MySQL configuration, deployment and rollback remain to be verified there. Physical-device and hosted checks remain open until observed in their receiving environments.


## Continue the work

The [product plan](docs/decision-engine.md) explains the decision journey and its supporting work. To attach a React tool to the running scene, use [the production integration](docs/maintainer-runbook.md#attach-a-production-tool).

The [maintainer runbook](docs/maintainer-runbook.md#check-the-build) explains the Chrome check and how to get a checked preview from GitHub Actions.

- [How the Guide works](docs/research/guide.md) · [Showcase and snapshots](docs/research/showcase.md) · [Opening a block and returning](docs/research/zoom-and-return.md)
- [Technical field guide](docs/technical-field-guide.md) · [Method comparisons](docs/research/method-shelf.md) · [Evidence and benchmarks](docs/research/evaluation-evidence.md)
- [Decision axes and alternatives](docs/decision-axes.md) · [Interaction and accessibility review](docs/research/interaction-review.md)
- [How the cube turns and opens](docs/cube-experience.md) · [How to read an estimate](docs/decision-brief.md)
- [Learning and glossary](docs/learning-and-glossary.md) · [Renderer and code choices](docs/research/architecture.md)
- [Type and writing](docs/research/typography.md) · [Color and controls](docs/research/visual-direction.md)
- [Implementation and verification](docs/backlog.md) · [Working guidance](AGENTS.md) · [Maintainer runbook](docs/maintainer-runbook.md)
