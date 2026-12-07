# Art direction for the decision cube

A visitor should see what they can turn, which choice they made and what it changes. Start with four saturated squares, narrow ink seams, a small bevel and a lifted shadow. Use circles for the whole-cube grips, short rails for slices and a square corner cut with a check for the selected choice. The shapes teach the controls. A shallow arc of neighboring options appears when a grip receives attention. Keep each word upright on its own plate while the slice moves underneath.

The arc and asymmetric type take inspiration from [Joost Schmidt’s 1923 exhibition poster](https://www.moma.org/collection/works/6235/). This Bauhaus interpretation combines several existing palettes. The [Bauhaus-Archiv](https://www.bauhaus.de/en/discover/article/bauhaus-knowledge-in-a-nutshell/) describes the school’s experiments with color and shape. The repository supplies the specific colors.

See [type and writing](typography.md) for the font comparison, and [responsive choices](../cube-experience.md#choosing-an-interaction) for long labels and alternatives to a menu.

## One readable face

Try an orthographic camera equivalent to CSS `rotateX(-12deg) rotateY(-18deg)` with zero roll. The front retains about 93% of its straight-on area and fills about 65% of the projected silhouette. Isometry gives it about a third. These estimates use projected face areas proportional to the positive camera-facing components of the transformed unit normals. Refit all projected corners when a drawer opens or the phone turns. Perspective needs its own fit.

Place the choice label directly on each forward square in an unlit region. Shade the bevels and side walls. Let the top and right planes hint at the next area as space allows. A tap on the exposed edge brings that area forward. Resolve a choice only on the settled active face. Keep occluded and rear targets out of hit testing and keyboard order. Show an accessible selector for all areas. At narrow widths, shorten the arc to the immediate neighbors and offer the complete list in a sheet.

## Paint pairs

Use these opaque sRGB pairs as the starting palette. Ratios below are rounded for reading. Compare the unrounded value with the applicable threshold.

| Use | Ink | Field | Approximate ratio |
| --- | --- | --- | ---: |
| Tiffany tile | `#0a1120` | `#56d8c9` | 11:1 |
| Cobalt tile or evidence header | `#fffdf8` | `#2855f3` | 6:1 |
| Blueprint coral tile | `#0a1120` | `#ff7a66` | 7:1 |
| Blueprint gold tile | `#0a1120` | `#f2c94c` | 12:1 |
| Light stage | `#17345f` | `#fffaf2` | 12:1 |
| Dark stage | `#fffdf8` | `#0a1120` | 19:1 |
| High contrast stage | `#ffffff` | `#05090f` | 20:1 |
| High contrast focus on stage | `#ffe887` | `#05090f` | 16:1 |
| Evidence detail | `#17345f` | `#e7efff` | 11:1 |

Use the face ink for an inset focus line. Choose the outer line for the surrounding stage. Cobalt on warm paper and acid yellow `#f2ff67` on navy work well. Pairing Cobalt Operating Field ink `#17345f` with Tiffany Ledger coral `#fa7065` falls just below the 4.5:1 ordinary text threshold. The deeper tile ink above gives the lettering room to breathe.

Give options a translucent plate with fully opaque text. For example, 84% warm paper `#fffdf8` over black yields about 13:1 against navy text in a standard sRGB blend. Keep opacity local to the background. Check the rendered result through the sweep, including any lighting or postprocessing. High contrast uses solid plates, larger edge marks and text. In forced colors, allow system colors on native buttons and outlines, and use the same choices in a flat DOM view if the GPU scene loses the distinctions. Preserve camera, focus and chosen values across theme changes.

Use color to help track a choice as it moves. A check and inset corner confirm the selection, and a separate outline follows keyboard focus. Put a short, named observation beside the consequence on the cobalt evidence panel. A changed estimate gets its unit and a plain cause. Keep the conference view quiet until someone requests detail.

## An inspection visitors can keep open

Project one anchor from the same camera and moving cubie transform that draw the tile. Draw a curved SVG thread in a pointer-transparent sibling above the scene. Keep the panel interactive. A brief hover, focus or tap previews the result. Visitors can move into the panel, pin it or dismiss it with Escape. Suppress a dismissed preview until a fresh entry. During a turn, hide an occluded connector and retain the name on the pinned panel. Reattach it when the same tile comes back into view. Reduced motion draws the settled line immediately. A tap on a labeled control can perform every drag action.

A useful walkthrough is to open the selected tile, move into its evidence, turn the cube and come back. Can the presenter tell which choice survived and explain the changed estimate while the drawer is open? Inspect the actual label and focus colors wherever that journey exposes a concern.

## Reuse

- Human–AI Systems Exemplars `c16a4b57` supplies [Blueprint Pop](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/context-canvas-project-surface/context-canvas/styles/routes/ai-systems.css), the [Tiffany routing field](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/tiffany-conditions-routing-field.md) and [Cobalt Operating Field](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/cobalt-operating-field.tokens.css). The [Studio reel adjustment](https://github.com/driftframestudios/human-ai-systems-exemplars/pull/958) keeps option targets still while a rotor moves. Adapt this to the arc.
- Source of Truth Systems `4f9f3d34` shows [projected bounds](https://github.com/driftframestudios/source-of-truth-systems/blob/4f9f3d345d6b9ed97f2e3b6ff1a7ba69a55a9182/src/app/components/plate/plateGeometry.ts) and a [GossamerThread](https://github.com/driftframestudios/source-of-truth-systems/blob/4f9f3d345d6b9ed97f2e3b6ff1a7ba69a55a9182/src/app/components/plate/GossamerThread.tsx) whose spark follows the stroke. Borrow its single progress value and cleanup. Let the spark stop when it lands. In a WebGL renderer use the active camera’s own projection.
- Source of Truth Life Sciences `fc86666d` supplies the [scene palettes](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/src/app/theme/palettes.ts) and [mode behavior](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/docs/theme-contract.md). Its Plate uses a dot and a bar to preserve category differences in high contrast.
- The W3C explains [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [essential graphics and adjacent colors](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [hover and focus behavior](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) and [pointer alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).

## Spacing and small controls

The [live spacing array and paint roles](../../study/design.mjs) drive the [study controls](../../study/scene.css). Start at 4 CSS pixels. Use the ordered scale `0, 4, 8, 12, 16, 20, 24, 32, 44, 48, 64` at the default root size. Convert these values to rem once. Bind space to its purpose so changing a theme preserves geometry.

| Purpose | Working value at the default root size |
| --- | --- |
| Tile seam / label gap | 4 / 8 px |
| Field inset / neighboring control groups | 12–16 / 16 px |
| Drawer padding / larger section break | 16–24 / 32 px |
| Primary touch target / wider margins | 44 px minimum / 48–64 px |
| Native select | 44 px minimum height, 44 px reserved at logical end, decorative caret inset 20 px |

The [Industrial Ink contract](https://kindlight.systems/visual-fidelity-contracts/industrial-ink-visual-fidelity-contract) supplies the base rhythm, instrument hierarchy and selector geometry. The [component lab](https://kindlight.systems/visual-fidelity-contracts/visual-fidelity-component-lab-panels-drawers-commerce-flows) uses a 44 px reservation with a 16 px inset. The [ASCII Zine selector](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/ascii-zine-field.md) moves the indicator farther in. The [token pipeline](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/foundations/design-token-pipeline.md) distinguishes raw values, shared roles and component bindings. One shared module serves this study.

Use a labeled native select. Reserve the indicator lane with `padding-inline-end` and position the decorative mark with `inset-inline-end`. Keep its pointer events off. Restore native appearance and hide the custom caret in forced colors. The menu, arrow keys, focus and selected value stay with the browser. Let long area names wrap in a full-width choice. Keep native selectors for values that fit and expose the full directory for browsing. Keep form text at a readable size. Test the long delivery label in a real field with its default, focused and selected colors.

Choose ink from the surface directly behind the text. Light controls on a dark stage still use the on-light role. Check muted text, links, input values, selected options, focus outlines and the line beside the explanation against their composed backgrounds. Use a real outline for focus. Allow wrapping, inset the ring where clipping is likely, keep numbers aligned and leave space for a changed amount. With zoom or a virtual keyboard, controls can wrap and the sheet can scroll. Preserve native text selection in explanations and page scroll outside the turn grips. A system color override can replace a shadow, so an essential boundary gets an explicit border.

## Motion references

Use the [Make Way Grid](https://tympanus.net/codrops/2022/06/28/make-way-grid-effect/) to study how neighbors part during drill-in. The [folding box](https://tympanus.net/codrops/2022/12/13/how-to-code-an-on-scroll-folding-3d-cardboard-box-animation-with-three-js-and-gsap/) and [CSS Unfold](https://tympanus.net/codrops/2011/12/19/experimental-css3-animations-for-image-transitions/) show where a hinge belongs. The [draggable grid](https://tympanus.net/codrops/2025/09/01/recreating-palmers-draggable-product-grid-with-gsap/) informs resistance and release. Reserve the [pixel-to-voxel breakup](https://tympanus.net/codrops/2026/01/05/how-to-create-a-pixel-to-voxel-video-drop-effect-with-three-js-and-rapier/) for a depth change that remains clearer with it. Stop every effect at the settled reading.
