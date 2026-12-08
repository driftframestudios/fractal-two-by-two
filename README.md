# Driftframe Studios Adjustable 2×2

Adjustable 2×2 is an interactive decision matrix for teams deciding where to use AI. Business and engineering leads can compare rules, traditional machine learning and generative AI, agree on who checks the results and estimate how much staff time the work will take.

[Try Adjustable 2×2](https://driftframestudios.com/) · [Knowledge base](https://driftframestudios.org/) · [Browse the docs here](docs/README.md) · [Developer guide](docs/development.md) · [Working with AI coding agents](docs/agents.md) · [Repository skills](docs/skills.md)

![The cube compares four ways to check work by determinism and verification effort. Review together is selected.](docs/images/workspace.webp)

The opening question is **Who checks the work?** A rule can handle a predictable task. An AI draft may save time when a person can verify it quickly. Each square connects a choice to the work it creates. Turning a row or column reveals the method, evidence and person responsible.

## Try a decision

A freight team matches scanned delivery receipts to shipments. Dispatchers can check just the uncertain matches when updating a delivery status. If a match releases payment, the team wants a person to authorize every one. How many more hours would they need?

[Compare the two policies](https://driftframestudios.com/?view=engineering&topic=methods&example=receipts&setup=alternative) or [follow the receipt from scan to approval](docs/freight.md).

![Release payment selects Ask for approval. The preview compares the required checking hours with the hours already funded.](docs/images/funding.webp)

The payment example requires 400 hours of checking each month. The team already funds 48, leaving 352 hours to cover.

The nine scenarios use editable examples. The application models decisions and costs. You can explore every scenario in the browser without an AI account or a database.

## Run the site

Use Node.js 22.23.5 and npm 10.9.9. With nvm, run `nvm install` in the repository root.

```sh
npm ci
npm run dev
```

Open [Workspace](http://localhost:5173/) or the [learning page](http://localhost:5173/learn.html). The [developer guide](docs/development.md) traces a change from a scenario to the cube, budget and saved decision.

## Check a change

```sh
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

With the preview running and Chrome installed, run `npm run test:browser` in another terminal. Set `CHROME_PATH` to choose the executable. See [what the checks cover](docs/maintainer-runbook.md#check-the-build) and [live performance measurements](docs/performance/README.md).

## Architecture and hosting

HTML and CSS present a usable matrix before JavaScript starts. The 3D cube uses CSS transforms. Vite builds the site and loads the React tools on demand. The Node.js server adds an optional 24-hour browser workspace through GraphQL and MySQL.

[Engineering notes](docs/engineering.md) · [GoDaddy installation and rollback](docs/hosted-sandbox.md#install-verify-and-recover) · [Contributor instructions](AGENTS.md)

Created by Vikrant Varun Kudesia at Driftframe Studios. [Apache 2.0](LICENSE) · [Rule editor attribution](src/decision/REUSE.md) · [Native Investment Studio attribution](src/investment/REUSE.md)
