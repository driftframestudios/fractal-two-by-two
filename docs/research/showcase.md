# Showing one decision on a shared screen

**Workspace** is where people compare choices. **Showcase** gives the same cube or flat square the top of the screen. Open it on a method, a choice or the whole decision. Someone can examine the image, take a screenshot or ask the speaker to explain a particular block.

## Why this arrangement

[Tableau Reader](https://help.tableau.com/current/reader/desktop/en-gb/presentation_mode.htm) hides authoring menus and puts presentation controls at the lower right. [Google Slides](https://support.google.com/docs/answer/1696787?hl=en) groups presentation tools near the bottom and supports Escape. These precedents give the visual priority while leaving the speaker a way to change it. The following choices are design judgments for a decision people can edit together.

| Option | Useful property | Decision for this study |
| --- | --- | --- |
| Larger workspace with visible axes, inspector and controls | The speaker can teach the controls in place | Keep it as Workspace. The surrounding detail competes with the comparison on a shared screen. |
| Auto-hide everything until the pointer moves | Almost the entire window is available | People point at the cube as they talk. Movement must leave the reading and image still. A phone also needs an obvious way back. |
| Isolated stage with controls below | A clean rectangular picture and a predictable place to make changes | Use this for Showcase. Keep Workspace, Controls and Save image outside the picture. Offer Back in a nested view and Hide reading when a card is open. |
| Separate audience window | The speaker could keep notes private | Revisit for rehearsed talks. A second window adds sharing and synchronization choices to a quick discussion. |

Showcase works in a tab or an embedded view and keeps the browser’s own zoom available. A shared tab shows the open tools too. Put a personal note elsewhere. The bottom controls stay in document flow so the keyboard, enlarged type and short landscape screens have a scrollable path. Closing the controls leaves the cube at the same scale.

## What the hand does

- **Workspace** lets a visitor turn one slice. A named axis reverses the order of its endpoints. Exploring a choice opens a solid cube of related activities. Selecting a block holds its reading until the visitor picks another one. **Resume previews** restores mouse previews.
- **Showcase** assigns a swipe across the front to the whole cube. Horizontal and vertical turns bring adjacent decision areas forward. Inside an example, a swipe switches between activity and technology labels. In the flat view, use the labeled controls below. A tap or Enter shows the chosen reading. The pointer can cross every other block without opening or replacing a card.
- **Controls** exposes turns or a label switch, the decision picker, named axes and endpoint order, appearance, cube or square, human work, the Guide and an optional caption. Buttons provide the same destinations as the gestures. Moving outside the cube leaves the page available to scroll. Escape dismisses the active control or reading before leaving Showcase. Workspace restores the current selection, edits and view.

These choices apply W3C guidance for [pointer gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html), [dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [content revealed on hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html). Preserving page zoom and a tap route matters even on a device with precise touch input.

## What leaves the screen

If a second turn replaces the face before capture finishes, the study asks the speaker to save again. This keeps one decision’s question and axes together with its own visible choices.

**Save image** creates a local PNG. The default picture contains the visible solid or square, lettering, marks and any visible estimate. **Include question and axes** adds the question and ordered endpoints. For a nested example the caption names its parent conditions. A recipient can tell which decision produced that example without reading an ordinal scale into the colored blocks.

The [renderer](../../study/snapshot.mjs) waits for fonts and active turns, projects corners from the current pieces, rejects away-facing planes, draws the visible materials in depth order and fits the result into a square canvas. It includes exposed interior walls when the pieces are apart. The file leaves out the pointer, buttons, drawer, callouts and surrounding page. It is a picture of one view. Reopening an editable scenario and freezing a briefing have [separate contracts](../decision-brief.md#scenario-summary-and-presentations).

The browser handles the download. A future device share sheet could use [Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API) where the context, permissions, file support and a user gesture allow it. Keep the file route available. Let the sender choose the recipient.

## Evidence to carry forward

Chrome and Playwright WebKit opened a pinned delivery example, switched to another method, came back, entered Showcase, downloaded a labeled PNG and returned to the same choice in the flat view. A simulated phone swipe in Chrome changed the whole question. The WebKit phone layout reached it with the turn button. Both kept the card closed until selection. A further check on physical phones and a real screen share should ask a recipient to identify the selected choice and explain its assumptions from the saved image. That observation can guide caption defaults.
