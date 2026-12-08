# Working on Adjustable 2×2

Build a portfolio experience that helps people decide where AI fits, what needs human review and what a change might cost. A visitor should be able to turn the cube on a shared screen, explain a choice and recover their place. Start with the [visitor journey](docs/decision-engine.md) and the issue that owns the change. The [implementation sequence](docs/backlog.md) links the active GitHub issues. Source and working examples describe current behavior.

## Choose a workflow

Use the [repository skills](.agents/skills/README.md) when a change calls for a repeatable investigation, test or release procedure. The [examples](docs/skills.md) show when each one fits. Follow the project rules below for every change.

## Protect the decision

- Treat costs, hours, percentages and comparisons as rounded estimates. Choose whole units that preserve meaning, including a larger batch for small rates. Compute totals from the inputs, then round each displayed result. Compare useful magnitudes, direction and units in tests. Leave cent-level accounting and penny assertions out of this project. Keep technical boundaries such as expiry, permissions and contrast thresholds exact.
- Keep the test suite small. Every unit test exercises a public behavior, a plausible fault and an independently known result a visitor or operator depends on. Simple counts of nodes, files, events, tests and text lengths are out of scope. Extend an existing case when it already reaches the fault. Reserve browser work for a journey that depends on actual layout or interaction. See the [runbook](docs/maintainer-runbook.md#check-and-hand-back).
- Keep each [decision axis](docs/decision-axes.md) and its endpoints visible in Workspace and reachable through [Showcase controls](docs/research/showcase.md). Preserve the outcome by identity across reordering, transposition, wording and theme changes. Use persistent native labels, explicit units and correctable field errors. See the [interaction review](docs/research/interaction-review.md).
- Keep the selected outcome, visiting path and unsaved edits intact across camera, appearance and layout changes. Make recovery lead back to the work.

## Write for the person using the result

Use everyday adult-to-adult language. Put the actor and action in the label when responsibility matters. **A person decides** tells the team who makes the call. Name the action, the consequence and any assumption that could change the decision. Explain technical terms accurately where they matter. Keep a necessary qualification beside its claim and let it do its job once. Apply the same judgment to copy, comments, error messages, descriptions, issues and reviews. A code comment explains why a decision matters. A label helps someone choose. Read each in its actual setting.

Edit [shared copy](study/copy.mjs), [Guide questions](study/guide-words.mjs), [choice examples](study/activities.mjs), [technical readings](study/methods.mjs), [implementations](study/technology.mjs), [site identity](study/identity.mjs) and [spacing and colors](study/design.mjs) at their source. Keep identifiers stable as wording changes. Use the site record for the studio name and the shared credit in the Workspace and learning page footers. Keep Showcase and the Guide focused on the decision. Keep issue bodies self-contained with repository examples, contract paths and related issues. Background material stays with its original owner.

The [Guide](docs/research/guide.md) runs a separate example. Preserve the visitor’s return point across direct seeks, question changes and interruptions. In All areas, selecting a question keeps the panel open.

Run `node tools/prepare-identity.mjs` after changing shared readings or metadata. The [identity guide](docs/research/site-identity.md) covers icon and preview rendering. Use [outcome tools](study/outcome-tools.mjs) for a choice’s specific implementation and [activity readings](study/face-readings.mjs) for its checks, evidence and responsible person. Keep examples tied to outcomes, preserve the incoming path and use a visible name on each detail block. Report which comparison or action a test protects. A tally of controls, strings or files gives weak evidence for those claims.

## Maintain the Engineering guide

Edit [scenario requirements](study/engineering/), [shared checks](study/engineering/topics.mjs), [public links](study/engineering/paths.mjs) and [route identities](study/field-location.mjs) at their source. Keep [scenario turns and assumptions](study/engineering/setups.mjs) aligned with the decision catalog and [shared funding calculation](src/investment/setup-budget.mjs). Preserve links to older topics. Keep an example’s ranked unit, eligible population, cutoff, source and decision owner together. A report receives a proposed plan only when a visitor selects one. Keep scores, traces and staffing figures with their actual observations or user inputs. Regenerate the learning page and verify the originating activity after a shared view reopens.

For a setup, match the scenario, comparison and outcome before looking up an activity. Keep its method ID stable across rotations and both policies. Edit [the six labels and their explanations](study/engineering/scenario-faces.mjs), [tool capabilities and sources](study/engineering/tool-notes.mjs) and [the shared symbols](study/face-symbols.mjs) together. Check that a colleague opening a shared view can identify the evidence and who acts on it. [The field guide](docs/technical-field-guide.md#follow-a-piece-through-a-turn) describes the mapping.

## Submit one reviewable outcome

A small PR can say what changed and how it was checked. Add affected states, tradeoffs and recovery when a reviewer needs them. Keep platform status in GitHub. Before importing upstream code, check the exact revision, license, notices and the behavior that carries over. The [maintainer runbook](docs/maintainer-runbook.md) points to reusable skills, source and proof.
