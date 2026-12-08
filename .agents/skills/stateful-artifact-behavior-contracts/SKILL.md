---
name: stateful-artifact-behavior-contracts
description: Trace changes to accepted choices, previews, Undo, shared links and imported files. Use when several views or a second reader must recover the same decision and permitted assumptions.
---

# Follow one decision across views

Identify the [accepted scenario](../../../src/decision/store.ts), the [preview](../../../src/setup/SetupPreview.tsx) and the [address](../../../src/production/view-url.ts). Give each fact one owner. Record the comparison ID, outcome ID, policy and an unmistakable work assumption before the change. Coordinates and visible labels can move.

## Exercise the transition

1. Make an edit in a preview. Check the accepted values while the preview is visible and after dismissal. Apply the change and check that the choices and costs enter the same revision.
2. Inspect a different turn or reverse an axis. Follow the named decision through the new layout. Choose Undo after inspection and compare the entire prior decision, including its work estimate. Browser Back follows navigation history and can have a different destination.
3. For sharing or persistence changes, send the actual [export](../../../src/decision/exchange.ts) through the real reader in a separate store. Establish what should travel by default and what needs consent. Check the return path as well as the selected square.
4. Give the reader a plausible incompatible input. Check the reason for rejection, the prior working state and the next edit a visitor can make. Correct the input and retry.

## Example

Apply **Freight operations → Release payment**. Change only the exported policy to **Update dispatch** while leaving the payment figures intact. The reader should keep the prior decision and let the visitor open the corrected file. The [exchange cases](../../../tests/decision-exchange.test.mjs) cover mismatched assumptions and missing selections.

Run the steps that cross the changed boundary. Report which state survived, which value changed and what the next reader received. For a response still in flight, use [async draft recovery](../async-draft-recovery/SKILL.md).
