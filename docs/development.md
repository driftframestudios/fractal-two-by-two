# Follow a change through Adjustable 2×2

Start with a policy change. A freight team wants an authorized person to check every receipt before payment. Which part of the application decides what to show on the cube? Where does the extra work enter the budget? What should a colleague see in a shared link?

## Run the application

Clone [fractal-two-by-two](https://github.com/driftframestudios/fractal-two-by-two) and open its root. Use Node.js 22.23.5 and npm 10.9.9. With nvm, run `nvm install` to read [.nvmrc](../.nvmrc).

```sh
npm ci
npm run dev
```

Open the URL Vite prints. On the default port, [the freight preview](http://localhost:5173/?view=engineering&topic=methods&example=receipts&setup=alternative) opens **Release payment**. Switch to **Update dispatch**. The last decision and the share of receipts checked change together. The working decision stays put until you apply the preview.

Vite serves the interface. For a local build with the Node server, run `npm run build`, then `HOST=127.0.0.1 npm start` in a POSIX shell. The optional [MySQL workspace](hosted-sandbox.md) adds persistence. Vite alone covers the scenario, costing, file and link flows.

## Trace the payment policy

1. **Define the alternative.** In [setups.mjs](../study/engineering/setups.mjs), find `receipts`. Both variants combine records and filter candidates. The payment variant chooses the `access` comparison, selects `approve` and sets the share checked to 100%. Keep the scenario ID and variant order stable. Existing links identify policies by those values.
2. **Preview the change.** [SetupPreview.tsx](../src/setup/SetupPreview.tsx) holds the proposed inputs. When you apply the setup, [SetupPanel.tsx](../src/production/SetupPanel.tsx) checks for pending edits and sends the decision store an `apply-setup` command with the example, variant, topic and inputs. Keeping the preview separate lets a reader compare policies and leave with the original decision.
3. **Check the choices.** [setupFaces](../src/decision/setup.ts) looks up each comparison in the [catalog](../src/decision/catalog.ts) and checks that it contains the chosen outcome. The three selections are peers. A reader can examine the first one without walking back through a chain of parent screens.
4. **Price the work.** [setupBudget](../src/investment/setup-budget.mjs) combines the example, the policy changes and the proposed inputs. [The funding calculation](../src/investment/funding.mjs) separates total effort from hours that still need funding. Keep calculation precision through the estimate and round the displayed amounts.
5. **Accept one revision.** [The store](../src/decision/store.ts) prepares the choices and finances before it publishes a change. An invalid input leaves the previous decision intact. Inspecting a different turn updates the view and preserves the ability to undo the entire setup.
6. **Reopen it.** [Exchange](../src/decision/exchange.ts) writes and validates the scenario. The [view URL](../src/production/view-url.ts) selects a tool and topic. A colleague can open the same policy with example figures or receive the sender’s accepted figures by explicit choice.

## Exercise the boundary

Run the existing payment case from the repository root.

```sh
node --test --test-name-pattern="A payment approval" tests/decision-exchange.test.mjs
```

The [test](../tests/decision-exchange.test.mjs) changes a rate, opens links in a second store and checks what crossed the boundary. It also pairs the payment figures with the other policy. Accepting that file would give a colleague a plausible budget for the wrong decision.

For an interface change, run the production build. Keep the preview running while you use another terminal for the Chrome journey.

```sh
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

```sh
npm run test:browser
```

Set `CHROME_PATH` if Chrome lives outside the usual install location. For a change to shared text or metadata, inspect the generated HTML and [learning material](learning-and-glossary.md) after the build. Edit the source records so that the next build retains the correction.

## Find the right file

| Change | Start here | Check the result |
| --- | --- | --- |
| Initial display or a tap during startup | [Opening HTML](../study/index.html), [scene](../study/scene.mjs), [production entry](../src/production/main.tsx) | Tap a square before startup finishes. Its reading stays open. |
| A method or its evidence | [Scenario readings](../study/engineering/scenario-faces.mjs), [tool notes](../study/engineering/tool-notes.mjs) | Turn the same piece and check its evidence and owner. |
| A scenario in the Engineering guide | [Guide content](../study/engineering/), [asset build](../src/field/guide-assets.ts), [field tests](../src/field/field.test.mjs) | Compare the interactive reading with the static learning page. |
| A rule or an exception | [Rules](../src/decision/rules.ts), [rule tests](../tests/decision-rules.test.mjs) | Leave an approval unknown and try a case with a decisive input. |
| A tool or its return path | [Registration](../src/production/tools.tsx), [navigation](../src/production/view-navigation.ts) | Open a direct link, close the tool and check focus and browser Back. |
| A save or retry | [Browser panel](../src/hosted/HostedWorkspace.tsx), [HTTP handler](../server/workspace-http.mjs), [store](../server/workspace-store.mjs) | Exercise an interrupted save against the [disposable MySQL proof](../tests/mysql-workspace-http.mjs). |

[Engineering notes](engineering.md) · [Maintainer runbook](maintainer-runbook.md) · [Knowledge base](README.md)
