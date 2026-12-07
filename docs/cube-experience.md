# Recursive decision cube

## One model, three ways to work

The default experience is a floating, angled cube. Each active face exposes four decision outcomes in a 2×2. The flat view keeps equal square tiles in layout. The isometric view projects those same squares as rhombi. The 3D view gives the square face tiles depth as the exposed sides of eight cubies in a 2×2×2 assembly. Use an orthographic camera when parallel edges and equal axis foreshortening are the desired isometric reading. A perspective camera can provide a separate spatial feeling after comparison.

A face selects an authored constraint pair for a decision area. Each pair owns four stable outcome IDs keyed by endpoint IDs. A face overlay names its area, both constraints, and the available swap and replacement commands. A topic picker reaches the full catalog. The cube can show up to six faces at a time from the active topic or a curated group. Other areas remain reachable on the in-scene picker. A rear or obscured face has an equivalent visible control. Visible adjacent faces either identify actual authored choices or serve as quiet geometry.

An outcome with a child edge can become a full cube. Select the square, show its miniature 2×2 preview, and offer **Open decision**. The chosen cubie moves forward and subdivides into the child's eight cubies while the parent recedes. A stable breadcrumb and an **Up one level** action restore the originating face and outcome. Render the active node and one transition peer, with shallow discovery previews for reachable children. Load deeper geometry as requested. A terminal outcome opens its architecture and decision brief.

The **Rule builder** and **Scenario summary** read the accepted scenario through their own views. The builder edits a typed, bounded constraint draft and shows a decision, ambiguous matches, or an unresolved condition. A compiler can turn an admitted pair into a conjunction of its two typed endpoint predicates. Map builder drafts back to a face only when the applicable constraints determine one supported mapping. Richer AND/OR groups and unknown values stay visible as an editable rule with its decision summary. Preserve every predicate when a rule crosses to another view. Test exact round-trip for the shared subset and an explicit continuation for richer rules. The four cube cells and the rule evaluator must agree on the same fixtures.

## Camera, controls, and motion

| Visitor action | Semantic command | Flat and isometric motion | Spatial motion |
| --- | --- | --- | --- |
| Explore a different angle | Local camera move | Rotate the illustrative projection or use view buttons | Orbit and pan with a stable selected face until the visitor explicitly chooses another face |
| Reverse a row or column dimension | Reorder its endpoints | Fold the affected tiles along their shared edge and unfold at the new positions | Turn a bounded slice, then settle at a canonical orientation |
| Replace a row or column constraint | Select an authored compatible pair | Fold and reveal the new labels and four authored outcomes | Reveal a named alternate face or reassemble the slice around the new pair |
| Enter or leave a branch | Navigate along a stable edge ID | Expand the selected tile into its next square grid, or fold back | Separate the selected cubie and resolve it into a child cube, or reverse the sequence |
| Preview a scenario preset | Prepare a versioned draft | Show change markers and unfold the proposed arrangement | Stage a short sequence of turns and snaps that ends at the proposed arrangement |
| Apply or undo a scenario change | Commit or restore one accepted state | Settle the view and announce the result once | Settle transforms and labels at the reducer's accepted state |

Store orientation as a finite local state when a true quarter-turn is rendered. Use discrete signed-axis permutations for settled cubie positions and interpolate render transforms between them. Keep visual moves separate from catalog identity. Derive the preview from the pending command and rebase or cancel a gesture on a newer edit, lost capture, resize or a change of view. The animation can finish or settle immediately without issuing another command. On ordinary editing, commit one accepted command and give its renderer a generation. During a preset preview, animate the draft and wait for Apply to change the scenario.

Adapt the Plate precedent's camera-to-screen projection, cancellable camera, and floating labels rendered on a sibling overlay plane. The spatial carrier keeps `preserve-3d`. Fade or dissolve on leaf faces, a sibling effect plane or a disposable transition mesh. Group opacity, filters, clipping, isolation, and paint containment can flatten a 3D subtree. Keep overlay buttons readable and stationary during a gesture. Give every selected, proposed, and held state a label or outline in addition to paint.

Use one pointer gesture vocabulary for mouse, pen and touch. A captured horizontal drag on a visible slice handle previews its legal next action. A drag on a separate stage handle or background orbits the camera. A tap or click selects or applies a named action. Reserve browser vertical scrolling outside the interactive gesture region and provide tap buttons for the same outcome. Keyboard controls reach topic, face commands, four outcomes, return, view switch, presets, and Guide. Escape cancels a draft gesture or restores the available parent according to focus. Announce the settled state, keep focus on stable DOM controls, and provide immediate equivalents under reduced motion.

## Delivery choices

1. Build equal square DOM tiles with a flat fallback, an SVG or CSS isometric projection, and one nested drill-in. Keep text and controls in the DOM. Use short fold and settle transitions where they communicate a change.
2. Implement the 2×2×2 carrier with CSS 3D and Motion springs. Compare true quarter-turn geometry with a shorter authored morph. Either carrier must settle onto the same topic, pair, outcome and path.
3. Adopt lazy Three.js only if CSS 3D misses a named visual or interaction criterion that the measured alternative meets. Use an orthographic camera, progressive enhancement and the same DOM controls; recover to isometric after context loss or an unsupported device. A dissolve or particle effect gets a bounded lifetime and device budget.

Keep the cube present on desktop, tablet, and phone where it remains readable. A narrow layout uses a compact square overview with one selected decision detail and a persistent view switch. Compare keyboard, touch, WebKit, forced colors and reduced motion. A minimally usable decision, summary and return path stay available during a renderer failure.

Treat gesture recognition, layout, exact geometry, motion, and comprehension as different observations. Verify accepted state and focus before measuring settled paint, frame time and transfer cost. Compare repeated manual turns, branch inspection, interruption, direct links and the same task across all three views. The [visual direction spike](research/visual-direction.md) names the receiving comparison.
