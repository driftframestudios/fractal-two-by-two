# Follow a piece through a turn

A visitor should be able to follow **Review together** into **Check a reply**, see which row changed and choose the next move immediately. Open the activity cube and repeat the comparison with a column.

## Movement that explains a change

| Trigger | What to follow |
| --- | --- |
| Turn a slice on a phone | The control and moving pair get an outline. The old label and its estimate travel around the edge as the new reading comes forward. The camera pulls back to clear the question and axes. |
| Use a direction button on a phone | The whole cube moves at the same pace. The arriving question belongs to the new face. |
| Swipe the cube | The pieces track the finger. The original 490 ms release retains the gesture’s momentum. |
| Choose another reading | The explanation updates immediately. On wide screens a line draws from the new piece to its text. Resizing only repositions the line. |
| Open Human work | The rack controls rise in sequence. Focus and input remain available during the transition. |

The first button animation covered about 81° in 100 ms, which made it hard to follow a row. A phone user then found the 760 ms revision slow. The [current turn](../../study/solid.mjs) takes 600 ms. In 390 px Chrome and WebKit captures, the outgoing row, column and whole face traveled about 14° by 100 ms and 57° by 260 ms. The camera returns as the pieces start to rebound. A second tap takes over from the latest accepted face. Swipes, desktop turns, reduced motion and scenario playback keep their existing behavior.

The [plane transforms](../../study/solid.css) apply the camera, slice and local offset together. Software-rendered WebKit exposed inside faces with nested rotations. Holding a frame during the turn lets us check the labels and the silhouettes in Chrome and WebKit. The [phone journey](../../tools/check-study.mjs) checks a departing label during travel and its replacement at rest.

## Waiting for a real operation

The [life-sciences loading experience](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/3bb1465c9fb59ff186425eb7b152bed0a2385ed4/docs/loading-experience.md) keeps a useful entry page while scripts arrive and gives later waits a local indicator. The [first HTML](../../tools/prepare-identity.mjs) projects the same colored faces, question, symbols and labels as the working cube. Native radio inputs carry the choice through a slow connection, a failed start or a keyboard selection. The first screen reserves the geometry of the scene before the controls arrive, following [guidance on layout stability](https://web.dev/articles/optimize-cls). A narrow Mondrian frame appears at the edges after 140 ms and flutters away as the cube takes over. A faster load skips the frame. On a delayed start the controls ease into place while the chosen square stays still. A shared link applies its own view and decision after the scene starts.

The Guide, decision tools and browser workspace name the operation beside a local cube. The moving pieces indicate an ongoing request. A response, cancellation or recovery action ends that wait. Hidden tabs pause the spinner. Reduced motion shows a still cube, immediate choices and the same status text. See the [opening styles](../../study/waiting.css) and [W3C guidance on motion from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

## Visual references

[3D Grid Effect](https://tympanus.net/codrops/2014/03/27/3d-grid-effect/) connects a turn to the content it reveals. [Animated Grid Previews](https://tympanus.net/codrops/2018/10/31/animated-grids-layout/) informed the staggered panels, and [Grid Item Reveal](https://tympanus.net/codrops/2024/03/13/grid-item-reveal-animation-on-hover/) informed the short feedback on a new selection. The cube uses its existing controls, CSS and the Web Animations API. Keyboard and touch can reach each reading directly.
