# Production cube and control review

On December 7, 2026, Chrome 148.0.7778.98 exercised the production build at 1440 × 980 and in Pixel 7 emulation at 320 × 740 CSS pixels. The cold-load check used 390 × 844. The initial review used a local build, browser hit tests and keyboard, mouse or emulated touch input. The phone check below separates the hosted measurements from a visitor’s observations.

## Choice and pin · #6 and #27

Hovering **Use rules** and focusing **A person decides** previewed the respective readings. In Showcase, hover left the reading closed. Selecting a tile opened it and Escape restored focus to that tile. The Models preview named all four choices found on arrival. At a terminal rule, the reading named the process owner and the missing-date check.

On **Review together → Find sources**, switching to Technologies retained the source example as **Search index**. Crossing a neighbor with the mouse and keyboard preserved the pin, connector and Elasticsearch reading. The two audiences described staffing and routing respectively around the same 500 hours and $50,000 per month. Back restored the source block, then the parent tile with both Low conditions. In Delivery, the GitHub Actions reading held while focus crossed **Replay a case**. Its parked sibling opened the Inspect AI solver and saved-state scorer. Back focused that activity. **Test the join** showed service checks, rollout coordination and recovery.

## Small screens and paint · #8 and #22

At 320 px, All areas stayed open through Models, Data, Retrieval and Delivery. The complete delivery name occupied two lines, and Escape focused the opener. With the webfont blocked and text enlarged to 125%, the same name wrapped inside 278 px with no horizontal document overflow. Both compact axis controls named their endpoints and direction. Reversing rows and columns and replacing Determinism with Daily request volume left the Low-to-High or High-to-Low reading consistent between the picker and its rail.

A zero pace field displayed “Enter a review pace above zero.” A draft of 16 stayed focused through a simulated rotation to 740 × 320. After layout settled, its top was 275 px in the 320 px viewport. Closing returned to Human work, and Back returned to the originating lookup tile. The preview showed 125 more paid hours and $12,500 more per month. The narrow Showcase Guide opener was keyboard reachable and 44 px high.

| Surface | Observed contrast or control |
| --- | --- |
| Saturated reading faces | Dark ink `#0a1120` on gold, coral and Tiffany measured 11.88, 7.39 and 10.83 to 1. Light ink `#fffdf8` on cobalt measured 5.61 to 1. |
| Primary source link in the activity card | Actual link and card colors gave 12.66 to 1 in Dark, 8.52 in Light and 16.29 in High contrast. |
| Appearance and technical lab selects | The revised controls reserved 44 px at the end and 44 px in height. The appearance caret sat 20 px inside the end. Forced colors restored the native indicator. The selected tile retained its check mark and the focused tile its 3 px outline. |

## Renderer and cold load · #23

### Phone check

Keep the CSS cube and the square view. Both layouts lost the same part of the decision after a scroll. Framing the resting destination before animation restored it. A different 3D engine would still need that page behavior.

On the hosted v0.4.0 build, a phone user found the layout clear and the movement a little slow. We [shortened button turns](cube-motion.md) while keeping direct touch as it was. The physical phone’s cold timing and first recognized choice remain open.

1. Close earlier private tabs. In a new private session, open [Phone check](https://driftframestudios.com/?check=phone) in the foreground on the Node release containing this check. Note the first choice you can read and try.
2. From **AI use cases**, advance to **Models** and return. Try a row or column dimension and cancel the change. Start to turn a piece and ease it back. Notice whether the original choice stays put.
3. Open **Explore Models**, choose **Group batches**, then **Explore Delivery**. Go back twice. Try the route in **Square view**. Note any hidden label or point where you lose your place.
4. Open **Phone check** in the footer and press **Copy results**. Include the phone model, browser, network and observations. The report stays in this tab. The address bar returns to the ordinary view, so use the original check link for another run.

The [optional check](../../server/phone-check.html) samples the first frame where **Review together** fits and its center accepts a hit in the opening matrix or cube. When available, [first contentful paint](https://www.w3.org/TR/paint-timing/) sets a lower bound. A person reports actual recognition. The transfer estimate sums completed same-origin [navigation and resource transfers](https://www.w3.org/TR/resource-timing/#dom-performanceresourcetiming-transfersize) through the cube observation. Cached entries can report zero. The first control delay runs from the trusted [event timestamp](https://dom.spec.whatwg.org/#dom-event-timestamp) to the input handler. It excludes rendering and later interactions. A backgrounded tab or an unavailable value calls for another foreground run.

### Hosted baseline and return journey

Three cold visits to v0.4.0 used Chrome 148 at 390 × 844 with cache disabled, 4× CPU slowdown, 80 ms latency, 4 Mbps down and 1 Mbps up. First contentful paint and the first hit-tested choice bounded by that paint took about 660–760 ms. The cube target was ready in 1.05–1.12 s. Chrome reported about 167–168 kB transferred by then. Pointer dispatch took 7–13 ms. Each tap opened the requested activity by the second animation frame after the click, 59–63 ms later. These are emulated observations for this build and network profile.

**Explore Delivery** left the top row 88 px above the viewport in Chrome. The center of the focused **Split the work** tile was out of reach. Back restored **Group batches** with its question still above the screen. WebKit at 320 × 740 and the reduced-motion square view reproduced the fault. After the fix, the area controls, question and choices stayed visible through both returns in Chrome and WebKit. The focused tile accepted a center hit. Keyboard navigation and reduced motion retained the same choices.

At rest the opening cube target measured about 134 × 138 CSS pixels in Chrome and 115 × 118 in WebKit. The square targets measured 137 × 137 and 117 × 117 respectively. Changing the dimensions and returning to the original axes worked in both layouts. Canceling a touch turn in Chrome and pressing Escape during a WebKit drag preserved the prior choice.

### Initial local comparison

The same **Review together** label and both Low conditions remained selectable in each view. The observed target sizes are projected bounding boxes in CSS pixels.

| View | 1440 px desktop | 320 px phone emulation |
| --- | ---: | ---: |
| Front-facing cube | 171 × 188 | 115 × 118 |
| Isometric cube | 100 × 173 | 66 × 115 |
| Square view | 182 × 182 | 117 × 117 |
| Isolated D3 categorical comparison | 182 × 182 | 118 × 118 |

The temporary D3 7.9.0 comparison used [band scales](https://d3js.org/d3-scale/band), SVG axes and keyboard-operable buttons bound to the four rendered outcome IDs. Reversing the columns moved the selection left by one band at both sizes and retained its meaning. The existing flat view already supplies this reading. Keep the CSS cube, which also shows neighboring faces, and its flat alternative. D3 was used only in the isolated comparison.

Three cold contexts loaded entry `index-Cj_lRciW.js` with Chrome’s cache disabled, 4× CPU throttling, 80 ms latency, 4 Mbps down and 1 Mbps up. Each transferred 166,692 encoded bytes in the opening journey. First contentful paint was 272–276 ms. The first visible, hit-testable choice label appeared at 573–609 ms, before the display font was ready. Each real tap opened the requested activity. Pointer-down dispatch delay was 5–7 ms and the close-up was present two animation frames after the click, 40–57 ms later. These measurements describe this build and profile. Field latency, an actual mobile keyboard and physical touch ergonomics remain open.

The review found and rechecked three faults. Reversed axis previews now match the retained layout, product selects reserve indicator space, and releasing a mouse after an Escape-canceled grip drag leaves the original decision in place. A fresh press turns normally. Canceling the emulated touch gesture also preserved the original choice.
