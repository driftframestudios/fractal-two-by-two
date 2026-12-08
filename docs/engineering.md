# Engineering notes

A cube turn, a rule edit and a shared link can all describe the same decision. The application has to keep that decision recognizable while the camera moves, tools load and browser history changes.

## A square can move and keep its meaning

The [catalog](../src/decision/catalog.ts) indexes comparisons by ID. The [reducer](../src/decision/reducer.ts) applies commands to a scenario. The display projects a named outcome onto the current axes. Reversing an axis changes its screen coordinates. A saved row number alone would pick the wrong outcome after a reversal.

The same outcome ID can occur in different comparisons. [turnReading](../study/engineering/reading-library.mjs) looks up a reading inside a scenario using both the comparison and outcome. The larger symbol travels with the activity. Its smaller symbol tells a reader whether the visible face describes a method, a check or an owner. [PR #69](https://github.com/driftframestudios/fractal-two-by-two/pull/69) connects these readings to the scenario.

## A rule has two jobs

A **Composite** represents a rule as a tree. A leaf tests a dimension. AND and OR groups contain more rules, and NOT wraps one rule. A **Visitor** walks that tree and lets the caller decide how to represent each part. The [rule formatter](../src/decision/rules.ts) visits every branch so a person reviewing the rule sees every exception.

Evaluation can stop early. Consider `(high determinism AND high verification effort) OR approval granted`. When both parts of the first condition hold, the answer is true even if approval is missing. When the first condition fails and approval is missing, the answer is unknown. Treating missing approval as a denial would hide the information a reviewer needs.

The importer checks shape with an explicit stack and a set of visited objects before recursion. It admits up to 64 nodes and eight levels. For n admitted nodes a full traversal visits n nodes. Evaluation may finish earlier. The [rule tests](../tests/decision-rules.test.mjs) include a property that throws if a decisive case still reads approval.

## A fast first paint can lose the first tap

The initial HTML already offers an interactive matrix. The [production entry](../src/production/main.tsx) loads the scene, then starts the decision session and navigation together. On a fresh visit a tap during startup belongs to the visitor. On a shared link the requested decision takes priority over the temporary opening matrix.

[PR #76](https://github.com/driftframestudios/fractal-two-by-two/pull/76) covers the race. To reproduce it, delay navigation, select a square, then let navigation finish. Check the reading and press Back once. A screenshot of the first paint alone would miss a lost selection.

## Load the requested scenario

At build time a [Vite plugin](../src/field/guide-assets.ts) serializes each scenario to a JSON file whose name includes a hash of its contents. The menu contains the ID, labels and file location. The static learning page can present the full catalog while an interactive visitor downloads a single reading.

[The browser cache](../src/field/scenario.ts) uses a Map keyed by scenario ID. A pending entry prevents a second request for the same reading. A late freight response fills the freight entry even if the reader has switched to procurement. Navigation owns the active ID. Retry fetches a failed entry again. Retained data grows with the size of the distinct readings opened in the tab.

[PR #83](https://github.com/driftframestudios/fractal-two-by-two/pull/83) also moved opening styles into the HTML. In the [v0.5.4 live comparison](performance/README.md), median time to open the guide on the main domain fell from 381 to 330 ms against a 500 ms budget. First paint improved from 676 to 624 ms and still exceeded its 550 ms budget. The larger HTML took longer to transfer. These runs sampled one location in different release windows.

## Test a returning browser

A visitor opening Engineering guide saw the old **Technical lab** heading and missing scripts. A clean browser loaded the new release. The two hostnames had separate caches, and the browser could reuse a fixed loader address for 31 days. An old loader still pointed at files the new release had retired.

[PR #75](https://github.com/driftframestudios/fractal-two-by-two/pull/75) put content hashes in the loader URLs. [Vite](../vite.config.ts) writes the final names into the opening page. Keep the old browser profile through an upgrade. Open the guide, follow a scenario to the cube and return to the reading. A hard refresh would discard the evidence.

## An interrupted save can already have succeeded

A lost response leaves the browser uncertain. [The workspace panel](../src/hosted/HostedWorkspace.tsx) retains the command in a WeakMap keyed by the decision store. Closing a panel can release its UI while a new panel still needs the original command ID, expected revision and scenario.

[The server](../server/workspace-store.mjs) checks ownership and expiry, recognizes a previously completed request and checks the expected revision for a new write under a row lock. A repeated command can return its receipt. A different edit against a stale revision needs a conflict response.

[PR #44](https://github.com/driftframestudios/fractal-two-by-two/pull/44) tested the race by delaying a response, reopening the panel and retrying. A response from the dismissed panel must leave the active retry available. The [hosting guide](hosted-sandbox.md) covers the separate question of reopening a saved decision after a deployment.

[Developer guide](development.md) · [Working with AI coding agents](agents.md) · [Knowledge base](README.md)
