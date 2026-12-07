# A cube for a live decision

Open on **AI use cases** with the cube floating just below the title. The front squares carry the choices. A slim top and right edge hint at where to turn. Put the most useful question beside the chosen square. Everything else opens on demand. A visitor can make a decision before using the Guide.

## A map people can remember

Each face has a stable home. Left and right turns tell a story from the use case to the model, through scale and back to the data. A vertical turn reaches who may act or how to check the result. A convex cube has six outer faces. From an ordinary external viewpoint at most three face interiors are visible, with one face given the reading position.

| Home face | Decision | A choice that opens more detail |
| --- | --- | --- |
| Front | AI use cases | Review together → Model strategy and cost |
| Right | Model strategy and cost | Reserve capacity → Performance and scale |
| Back | Performance and scale | Protect capacity → Access and approvals |
| Left | Data and context | Look up sources → Retrieval and grounding |
| Top | Evaluation and monitoring | Stage a release → Software delivery and change control |
| Bottom | Access and approvals | Limit data access → Data governance and isolation |

The last three destinations are full decisions with their own axes, choices and links. Each has a dedicated child cube. **Decision area** reaches every area directly, including children. Direct entry uses a canonical path. Entry from a selected outcome records its edge so **Back to parent** restores that exact choice, face, axis order and focus. Treat links between home areas as navigation. Only a declared child edge increases depth. Keep the nesting graph acyclic.

For a larger catalog, index each area by ID, title, aliases and the question a visitor would ask. Add a branch when an answer changes a decision. Attach tools, alternatives, explanations and evidence to the relevant choice. For example, “How do I check the source?” can lead from live lookup to retrieval, access filters, reranking and a worked evaluation. A direct search for RAG opens the same place. A lens changes which explanation leads. It leaves the map stable.

We considered a second rotating bank of faces and a cube per audience. A rotating bank moves a remembered destination, and separate audience cubes make the shared decision harder to follow. Start with fixed homes and branches. Offer saved tours through those same destinations when people repeatedly use a particular route.

## Read the face

Keep the [axis names and endpoint pairs](decision-axes.md) attached to the front decision. The axis text sits on a screen-aligned plane beside the projected edge. Use the settled corners to center the columns and rows. On a phone, give each dimension a wrapping button with the order and direction visible. Opening **Read the matrix** shows the same choice under native row and column headings. Follow the [interaction review](research/interaction-review.md) for text enlargement, labels and recovery.

### Inside the selected square

Leave a gap between the cube and each axis. On a wide display the study adds space outside the projected edge, using a 44-pixel outward center offset on the left and 20 pixels below the map. On compact displays the two controls start a separate row with a 24-pixel gap. The outline recedes at rest. Text, direction, focus and high-contrast boundaries stay visible.

Select a square to zoom in. [Named blocks](research/inside-a-quadrant.md) unpack the work. Related parent choices separate to the side. See [zoom, expansion and return](research/zoom-and-return.md) for alternate transitions, physical pieces and measured points. **Back to cube** closes inspection. **Explore** enters a new decision where Back retraces the actual path. The [studio rack](research/studio-rack.md) adjusts the same review workload from either view.

### Read a piece from six sides

A turn changes the explanation attached to a choice. The decision square keeps its outcome, a leading activity, a technical term, an implementation example and two related activities. Choose the square to explore its activity cube. Each activity has six readings of its own. For **Prepare options**, a rightward row turn shows **Language model**, then **Claude citations**, then **Supported options**. A fourth turn returns to **Prepare options**. From the starting side, turn the column in either direction to find **Source passages** or **Decision maker**.

The [turn model](../study/solid.mjs) tracks the position of each side through mixed turns. A reverse turn retraces the last movement. Other pieces and the accepted choice stay put. The flat implementation panel marks the end of the path. **Back** restores the activity and its orientation. Turns are local to the tab. The shared decision carries the choices and the technical topic.

When several outcomes use the same product, name the operation that distinguishes the decision. For retrieval, [nearest-neighbor search](https://www.elastic.co/docs/solutions/search/vector/knn) finds candidates, [Boolean filters](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-bool-query) restrict eligible documents and [reranking](https://www.elastic.co/docs/solutions/search/ranking/semantic-reranking) changes the order of the candidates.

## What moves

| Action | Feedback during movement | What settles |
| --- | --- | --- |
| Drag a round grip, press a turn arrow or tap the exposed side | The whole cube follows the hand, with a little resistance near the next stop | A legal face comes forward. The visitor is browsing. Their scenario and cost stay put. |
| Pull a row sideways or a column vertically in Workspace | A dashed outline shows the pair under the pointer. A solid outline means releasing will complete the turn. | The pair reveals an activity, technical term or tool. Escape cancels the turn and preserves the choice. |
| Choose **See implementation and checks** | A shallow panel with staggered seams opens from the activity. | Selecting a tile changes the explanation here. Back restores the selected activity and its label turns. |
| Choose **Separate** | Each piece moves away from the center along its own diagonal. | The visible interior walls and the spaces between pieces show which parts will turn together. **Reassemble** closes the gaps. |
| Open **Row dimension** or **Column dimension** | The named options appear under the control. | Choosing a dimension loads the corresponding comparison. Escape closes the options and restores focus. |
| Choose **Swap rows** or **Swap columns** | The two strips exchange positions. In a flat view they fold and reopen. | Each outcome moves with its endpoint IDs. The selected outcome remains selected. |
| Choose **Swap axes** | The off-diagonal squares trade places. The dimensions exchange edges. | The selected pair still describes the same choice. |
| Hover, focus or tap a tile | A fine line connects the visible tile to its explanation. A tap opens its named examples. | Its question, recommendation, consequence and next action remain available. Opening a child requires a separate action. |
| Open a child | The chosen cubie lifts clear. Its small preview expands into a new 2×2×2. The surrounding pieces separate and dissolve. | The child’s own question and choices replace the parent. Returning reverses the path. |
| Try a preset | A short sequence of turns assembles a preview. A before-and-after reading names the change. | Apply accepts the proposal. Undo restores the prior scenario. Cancel leaves the original in place. |

The [solid renderer](../study/solid.mjs) rotates pieces around a common pivot. The positions are physical. The labels come from the active decision and the visitor’s choice of vocabulary. Turning a slice changes that vocabulary by outcome ID. Reversing an axis moves the associated outcomes and their labels. The rear decision keeps its own mapping. **Reset labels** restores the original wording.

Use a single active pointer, with capture on the chosen grip. Decide the gesture from the starting zone. Follow intent after a small travel threshold and settle at the nearest allowed stop with a damped snap. A short movement returns to the starting pose. Release after a drag suppresses the click. A second pointer, lost capture, Escape or interruption restores the last settled pose. Leave ordinary page scroll and pinch zoom available outside the grips. Give tap and keyboard users explicit turns, swaps, selectors and return. Announce the destination after settling.

## A legible stage

Start at 18° yaw and 12° pitch, with zero roll, then move closer to straight on for narrow screens. Fit projected corners into the free space. Use square geometry before projection. A flat layout shows equal squares, while an isometric preview shows rhombi. Keep the full label on the front face and shorten side labels to the area name where readable. Rear faces stay out of hit testing and keyboard order. When even the short label would clip, show the same choice in the square view or a full-width list.

Desktop has room for an anchored explanation beside the cube. On tablet, place the detail below the active face when space gets tight. On a phone, keep **All areas** above the cube, then place **Turn a slice** and **Other choices** ahead of the reading. See the [mobile navigation checks](research/mobile-navigation.md). Use a bottom drawer for **Human work**. An on-screen keyboard, device rotation or zoom can move the sheet and refit the scene while preserving the active field and draft. Preserve a scrollable route to all controls in short landscape windows.

A mouse or keyboard can preview another tile. Selecting a tile checks it and keeps the reading steady while the pointer moves. Choose another tile to change the reading. **Resume previews** restores pointer exploration. Draw the connecting line on a separate SVG plane from the projected anchor. Hide the line when its tile turns out of view. Reduced motion gives the final pose, focus and result immediately.

## Choosing an interaction

Choose the control by the question the visitor is trying to answer. Keep the frequent alternatives in sight. A person who knows the destination can jump directly. Someone exploring the vocabulary benefits from seeing the question attached to each title.

| Task | Desktop | Tablet | Phone or high zoom |
| --- | --- | --- | --- |
| Find an area by its meaning | **All areas** stays beside the cube as the visitor chooses successive questions. A native picker jumps directly. | Put the open list below the cube when it needs more room. Keep the current entry marked. | Each card wraps the name and question. Swipe through the strip or use Previous and Next. Close or Escape returns to the opener. |
| Explore the cube by feel | Pull a circular grip, click the side or use arrows. | Leave a clear grip zone around the cube and keep the hand clear of the label. | Move the grips below the face where a thumb can reach them. Preserve scrolling around the grips. |
| Change a row or column | Name the dimension beside the edge. List its compatible alternatives below the trigger. | Tap the rail to keep the choices open. A stationary control selects each alternative. | Use a wrapping sheet of labeled choices with the current one marked. Reserve swiping for the rail itself. |
| Compare a small set of alternatives | Keep both role readings visible, or use labeled radio buttons. | Use a short row of choices and a shared preview. | Stack the options when names wrap. A segment that fits can stay in place. |
| Browse examples | Show adjacent scenario cards or a preset reel with a shared preview. | Use a manually stepped strip and a visible index. | Let an adjacent edge suggest another example. Keep Previous, Next and a direct list available. |
| Edit cost or choose an appearance | Typed input and stepper for a rate. A compact native select fits familiar settings. | Large touch targets and an anchored drawer. | Use a numeric keyboard and a full-width field. Open a taller sheet when editing would cover the amount. |
| Find a known term in a much larger catalog | Search aliases and full questions with a visible result list. | Let search results reuse the same grid. | Keep the search field and current result visible above the keyboard. Offer Clear and a route back to browsing. |

A carousel suits a sequence of examples where each one makes sense alone. Offer manual stepping and preserve focus on the control. A complete directory belongs alongside it because people may miss later items. A baseline and a proposal belong together. Putting one on each slide asks people to remember the values they need to compare. Keep a jump menu for familiar choices that fit. If reading a name requires opening the menu, promote it to a wrapping control.

In the study the compact card follows catalog order, while the round grips follow cube geometry. Label the former **Previous decision area** and **Next decision area**. Label the latter by destination. Selecting a directory entry brings that area forward and leaves the list ready for the next choice. The [Guide](research/guide.md) demonstrates the same path. Previewing it, focusing it or canceling the list preserves work. A breakpoint change preserves the chosen ID, draft, open tool and a meaningful focus destination. At 320 CSS pixels the full **Software delivery and change control** choice must remain readable.

The [Studio reel](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/studio-rack/zoetrope-preset-selection.md) keeps targets fixed while the rotor moves. [GOV.UK on selects](https://design-system.service.gov.uk/components/select/) describes discovery difficulties. [WAI’s carousel tutorial](https://www.w3.org/WAI/tutorials/carousels/) and [keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) cover user control, discovery and focus. [USWDS combo box guidance](https://designsystem.digital.gov/components/combo-box/) records assistive technology concerns. Add a custom combobox only when finding a known term becomes a demonstrated problem. Size the control for the available space, with [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [pointer target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) checked in context.

## Showcase

**Showcase** keeps the current 3D or flat view, including a nested choice. The image stands alone at the top. A swipe turns the whole cube. Hover leaves the screen clear. A deliberate selection opens a reading below the picture. **Controls** provides turn buttons, adjustments and an optional caption for **Save image**. **Workspace** returns to the working view. The [research and snapshot contract](research/showcase.md) explains the placement, alternatives, keyboard behavior and phone checks.

For a call, start with **Review together**, open **Human work** and change 20 replies checked per paid hour to 16. Ask where the extra 125 hours might come from. Choose **Apply**. The same tile now shows about $62,500 per month. Closing the controls retains an unfinished edit. Cancel restores the previous accepted values. A future briefing will freeze the accepted revision for a report.

## Rules and return

A selected cell represents the conjunction of its two endpoint predicates. The rule builder can reconstruct that pair when the expression identifies a unique authored mapping. Preserve nested AND/OR, negation, additional predicates and unknown inputs in an editable rule when the mapping is ambiguous or richer than a face. Offer **View rule** with an explanation. Switching to a visual preview keeps the rule intact. A terminal outcome opens the architecture and [decision brief](decision-brief.md).

See [renderer choices](research/architecture.md) and [visual direction](research/visual-direction.md) for the source comparisons and the conditions that would change the design.
