---
name: visual-contract-receipt-design
description: Verify visual or interaction changes to the cube, controls, tables or documentation. Choose evidence for the specific risk, such as clipped labels, missing focus, inaccessible columns or unstable rendering.
---

# Verify what the visitor can see and do

Name the task, the state and the failure a reviewer should be able to detect. Pick the browser, viewport and input method that expose it. Use [the existing browser check](../../../tools/check-study.mjs) when it already reaches that state.

## Select the observation

| Risk | Evidence |
| --- | --- |
| A disclosure looks open while assistive technology reports it closed | Compare the accessible name and expanded state with the visible content. |
| A wide table hides a result from keyboard users | Focus the scroll region, move right and back, and observe which cells become visible. |
| A label collides with an axis or a drawer covers the next action | Compare bounds and test the intended hit target at the affected width. |
| A theme loses a selected state | Inspect computed colors and the visible check, border or text cue. |
| A transform flattens a cube piece | Inspect a crop of the same stable pose and the transform chain. |

## Make the comparison useful

Wait for the relevant content and fonts. Hold input, pose, browser engine, pixel ratio and motion preference steady for image comparisons. Preserve the accepted image until review. Record the difference that affects the task. Recheck a suspected rendering variation before changing a tolerance.

For the [performance tables](../../../docs/performance/README.md), try a narrow WebKit viewport. Confirm the region is reachable in keyboard order and the far column scrolls into view. Check the [keyboard handler](../../../docs/site/reading.js) if focus moves but the columns stay put. A full-page image alone misses that failure.

Report the action, environment and observed result. Add a screenshot when the reviewer needs to judge appearance. Keep device-specific conclusions tied to the device exercised.
