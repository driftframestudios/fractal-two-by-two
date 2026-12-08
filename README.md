# Driftframe Studios Adjustable 2×2

**Where would AI help, and who would check its work?** Turn the cube to explore a decision, open a choice and see how a change affects the people doing the work.

## Try a decision

On [AI use cases](https://driftframestudios.com/), choose **Review together**, then **Find sources**. Select **See implementation and checks**. The shallow panel is the last level. Compare a search index with an exact lookup, then use **Back** to return to the activity. **All areas** opens other questions. **Read the matrix** presents the choices as a table.

- On a phone, use the arrows beside **All areas** to browse. Swipe a 3D piece to turn a row or column, or tap a control under **Turn a slice**. Swipe beside the cube to scroll.
- Open **Guide** to [start with a question](https://driftframestudios.com/learn.html#guided-examples) or **Try a row turn**. On a phone, open **Questions** to find both. Tap either highlighted square, then **Turn back**. Scrolling keeps the Guide playing. If you explore on your own, **Rejoin** returns to the example.
- Use **Rules and sharing** to read the decision for a business or engineering audience, inspect its rule, and copy a decision link or save a scenario file. Include assumptions only when they are suitable to share.
- Open **Cost and funding** to compare an operating estimate, funded capacity and proposed assumptions. A preview shows the accepted and proposed values before you apply it. Undo restores the previous edit.
- Open **Engineering guide** to see how a team could build and check a solution. Select **Recall at top N** and switch from insurance to freight to see how the measure changes. Add a plan to **Cost and funding → Scenario summary**.
- **Showcase** enlarges the cube or matrix for a shared screen and can save an image.

Copy the address of a view to open the same tool, Guide question or Showcase on another screen. To share the accepted decision and choose which assumptions to include, use **Rules and sharing**. See [how view links work](docs/view-links.md).

The examples use rounded estimates. Change the assumptions to see what would affect your team.

### Start with a scenario

In **Engineering guide**, choose **Freight operations → Show on cube**. Follow the dispatcher's decisions about a delivery receipt or jump to one using the small 2×2s below the cube. **Done** returns to the reading.

Choose **Preview setup and funding** to compare **Update dispatch** with **Release payment**. Releasing payment requires a person to check and authorize every match. Adjust the example workload, paid checking pace, hourly cost, funded hours and pilot costs to explore your circumstances. The example amounts are editable planning estimates.

Choose **Use this setup** to accept its three cube choices and assumptions together. The working cube identifies the scenario and policy. **Change setup** lets you compare the current policy with another one. **Undo setup** restores the preceding decision, even after you inspect a turn. Apply or cancel an unfinished Human work or Cost and funding edit before using another setup. The nine examples cover institutional finance, insurance, freight, enterprise search, software delivery, manufacturing quality, customer service, procurement and infrastructure.

Open **Combine records**, select **Compare records**, then choose **Evidence**. The dispatcher can compare the scan with the manifest. Select **Check** to see which fields must agree. The large icon identifies the activity as you turn the cube. The smaller icon names the reading.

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

The opening page and cube live in `study/index.html` and `study/scene.mjs`. The TypeScript entry in `src/production` mounts the scene and loads the decision, investment and field tools when requested. `src/decision` owns scenario state, rules and interchange. `src/investment` owns estimates and proposals. `src/field` renders the [Engineering guide](docs/technical-field-guide.md) from the [scenario catalog](study/engineering/). The learning page remains readable without scripts.

The Node receiver serves the built site and an optional browser workspace backed by MySQL. A workspace lasts 24 hours from creation. Anyone using that browser profile can open it during that period. Public pages remain available when the database is unavailable.

GoDaddy Node.js Hosting supplies the MySQL connection. For first installation, upload the setup ZIP in Preview and save a decision. Upload the ordinary ZIP to the same app, reopen the saved decision, then publish. Use the ordinary ZIP for later updates. The [hosting guide](docs/hosted-sandbox.md#install-verify-and-recover) covers verification and recovery.


## Continue the work

The [product plan](docs/decision-engine.md) explains the decision journey and its supporting work. To attach a React tool to the running scene, use [the production integration](docs/maintainer-runbook.md#attach-a-production-tool).

The [maintainer runbook](docs/maintainer-runbook.md#check-the-build) explains the Chrome check and how to get a checked preview from GitHub Actions.

- [How the Guide works](docs/research/guide.md) · [Showcase and snapshots](docs/research/showcase.md) · [Opening a block and returning](docs/research/zoom-and-return.md)
- [Performance budgets, browser comparisons and loading costs](docs/performance/README.md)
- [Technical field guide](docs/technical-field-guide.md) · [Method comparisons](docs/research/method-shelf.md) · [Evidence and benchmarks](docs/research/evaluation-evidence.md)
- [Decision axes and alternatives](docs/decision-axes.md) · [Interaction and accessibility review](docs/research/interaction-review.md) · [Phone controls](docs/research/mobile-navigation.md)
- [How the cube turns and opens](docs/cube-experience.md) · [How to read an estimate](docs/decision-brief.md)
- [Learning and glossary](docs/learning-and-glossary.md) · [Renderer and code choices](docs/research/architecture.md)
- [Type and writing](docs/research/typography.md) · [Color and controls](docs/research/visual-direction.md)
- [Implementation and verification](docs/backlog.md) · [Working guidance](AGENTS.md) · [Maintainer runbook](docs/maintainer-runbook.md)
