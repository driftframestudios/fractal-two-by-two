---
name: responsive-intent-handoff
description: Keep a cube selection, Guide return point or direct link intact across delayed startup, viewport changes, interrupted playback and manual takeover. Use for presentation and navigation races.
---

# Keep the visitor’s place

Read the [scene](../../../study/scene.mjs), [startup sequence](../../../src/production/main.tsx) and [navigation](../../../src/production/view-navigation.ts) for the affected transition. Write down the requested view, selected comparison and outcome, pending work and control that should regain focus. Keep camera position separate from the accepted choice.

## Reproduce the interruption

1. Pause the actual dependency or animation that lets two actions overlap. Use an existing request gate such as the one in [the early selection journey](../../../tests/view-browser.mjs). Wait for a usable control before acting.
2. Make the competing choice. Identify which request still owns the view. On a fresh visit a tap on **Review together** should survive startup. A link to **Audit the rule** carries the sender’s choice through a tap on the temporary default matrix.
3. Release the earlier operation. Check the visible reading, current address and next action after completion. A late callback can still change focus, restart motion or overwrite browser history after the correct content appears.

## Follow the changed interaction

For [Guide playback](../../../study/guide.mjs), preserve the visitor’s original return point when they explore independently. Verify that Rejoin resumes the example and closing the Guide returns to the visitor’s work. For a layout change, switch widths while the reading is open and reach the same action by touch or keyboard. With reduced motion, the result should remain reachable without waiting for a transition event.

Choose the smallest journey that distinguishes the race. Report the interruption, the action that won and how the visitor continued. Identify device emulation separately from a physical phone.
