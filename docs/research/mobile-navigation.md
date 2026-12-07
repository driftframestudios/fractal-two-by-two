# Keep the next move beside the cube

On a phone, open **Review together**, select **Find sources**, then expand **Technical details**. Someone comparing two approaches should be able to turn a column or try another choice from the same place on the screen.

## What moved

In a 390 × 844 Chrome viewport, the original activity cube ended around 588 CSS pixels down the page. **Turn a slice** began around 1,305, then moved past 2,000 when the explanation expanded. The reading sat between the picture and the controls.

In the revised layout the cube ends at 556. Its axis values come next. **Turn a slice** occupies 611–728 and **Other choices** occupies 740–833. Opening the technical explanation leaves both groups at the same document positions. The figures describe this example at default text size. On a shorter screen, the same sequence matters more than fitting a particular height.

At 844 × 390 in WebKit, stacking the open area list above the cube left only its top visible. The list now sits to the side in wide phone layouts. The arrows, current question and all four front tiles of **Model strategy and cost** fit together.

| Visitor action | What the interface does | Why |
| --- | --- | --- |
| Compare areas | The arrows beside **All areas** step through the catalog. Keep the list open and mark the active entry as the cube changes. | [WAI guidance on previous and next controls](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) keeps focus available for another press. |
| Turn a row or column | Swipe across a solid Workspace piece or tap one of the four named controls. Round arrows turn the whole cube. | [WCAG on dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) calls for a single-pointer alternative to a drag where applicable. A tap also helps on a crowded screen. |
| Read and compare | A tap checks the tile and holds its explanation. Tap a neighbor to switch. With a mouse, **Resume previews** lets the pointer explore again. | [Hover capability](https://www.w3.org/TR/mediaqueries-5/#hover) varies by input. A phone needs a direct way to choose the next explanation. |
| Explore another method | **Other choices** comes before the reading. On the shallow panel, **Other activities** changes the example in place. Back returns to the activity and its labels. | The [focus sequence](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) keeps related controls together as the text grows. |

Use a 44 CSS pixel minimum for the main touch controls. That is a product choice. [WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) sets a 24 × 24 CSS pixel minimum with exceptions. [Apple’s design guidance](https://developer.apple.com/design/tips/) uses 44 × 44 points for native touch targets.

## What a button needs to show

A tap starts a move from rest. A swipe has already shown part of the turn under the visitor’s finger. [Motion and waiting](cube-motion.md) explains why each keeps its own timing.

## Where a swipe starts

The browser considers the target and its ancestors when the gesture begins. Changing touch behavior after a finger starts moving comes too late. The [Pointer Events specification](https://www.w3.org/TR/pointerevents3/#the-touch-action-css-property) explains this timing.

On the solid Workspace cubes, allow pinch zoom and let a one-finger drag turn the touched row or column. Keep the page scrollable along the sides and over the surrounding text. The flat grid, narrow list and shallow panel keep vertical scrolling. Showcase gives a swipe to the whole cube. A canceled gesture leaves the settled labels intact. The [gesture styles](../../study/solid.css) and [turn handler](../../study/solid.mjs) implement that split.

## What we checked

Chrome touch emulation covered vertical turns on both cubes, a second turn during motion, cancellation, scrolling beside the cube and pinch zoom during a drag. The [browser journey](../../tools/check-study.mjs) checks that the right column changes while the page holds still, and that the next area, sibling choices and technical explanation remain usable. WebKit emulation covered touch targets, taps, layout and gesture settings. A physical phone remains the best place to judge thumb reach and native swipe feel.
