# A readable cube in motion

Lead with a working 3D cube built from CSS planes and native buttons. The hardest moment is reading a choice, turning the cube and finding that choice again during a call. A separate game runtime earns its place when it makes that moment clearer or makes a particular effect possible within the phone budget.

## The view from the front

Start at **18° of yaw and 12° of pitch** with parallel projection. The front carries complete choice labels. The side and top carry short area names when they fit. As a visitor turns the cube, the incoming face earns the full labels. Keep them upright at each stop. Use a thin line to join the selected tile to one screen-aligned detail panel on hover, keyboard focus or tap.

The geometry check projected the corners of a unit cube, rotated around Y then X, and fitted its silhouette inside a 288 CSS pixel square. These rounded results describe the geometry before seams and padding.

| Resting view | Area retained by front face at equal scale | Horizontal span of a front tile after fitting |
| --- | ---: | ---: |
| Equal-axis isometric | 58% | 62 px |
| Front view, 18° and 12° | 93% | 109 px |
| Compact view, 10° and 8° | 98% | 122 px |

For yaw and pitch between 0° and 90°, the retained fraction is the product of their cosines. Scale the projected corners uniformly to fit the larger screen span. Half a scaled edge times the cosine of yaw gives the tile width along the screen's horizontal axis. Check real line wraps with the longest label and zoom. Fit the moving silhouette above the Showcase controls, using the [upright camera's corner fitting](https://github.com/driftframestudios/source-of-truth-systems/blob/4f9f3d345d6b9ed97f2e3b6ff1a7ba69a55a9182/src/app/components/plate/plateGeometry.ts) with the cube's bounds and projection.

## How the solid pieces turn

The [study renderer](../../study/solid.mjs) puts the camera transform, shared pivot, piece translation and six surface planes on separate DOM nodes. It keeps the three-dimensional chain intact. The [CSS Transforms specification](https://www.w3.org/TR/css-transforms-2/#grouping-property-values) explains why opacity, clipping and filters on a grouping ancestor can flatten its children. Fade a departing label or sibling independently. During movement each piece owns a local pivot. At rest each visible plane carries the complete projection. This keeps lettering and edges visible in WebKit captures where nested depth alone produced a picture of the rear surfaces.

Each piece has signed coordinates in a frame where positive directions point right, down and toward the visitor. A positive turn about Y maps (x, y, z) to (z, y, −x). A selected row shares one y coordinate. Rotate that subset and leave the other row in place. A whole turn uses every piece. The integer result supplies the settled geometry. [Web Animations](https://www.w3.org/TR/web-animations-1/) interpolates from the prior angle with a small overshoot. Reduced motion applies the same destination immediately. Memory and turn work stay bounded by the visible pieces. The example tree expands one choice at a time.

The [mobile gesture policy](mobile-navigation.md) assigns one-finger swipes to a row or column on solid Workspace cubes and to the whole cube in Showcase. The margins, flat grid and shallow panel preserve vertical scrolling. Both modes support pinch zoom. Snapshot rendering reads the settled geometry only when requested. See [Showcase](showcase.md).

## Renderer choices

| Option | What it would bring | Decision |
| --- | --- | --- |
| [CSS 3D](https://www.w3.org/TR/css-transforms-2/) and [Web Animations](https://www.w3.org/TR/web-animations-1/) | Native focusable text attached to face planes. Nested transforms support a common slice pivot. | Build first. Keep the 3D ancestors free of group fades and filters that flatten depth. Put effects on the leaf or a separate plane. |
| [Three.js](https://threejs.org/docs/pages/WebGLRenderer.html) | WebGL 2 depth, custom dissolves, an [orthographic camera](https://threejs.org/docs/pages/OrthographicCamera.html) and [ray picking](https://threejs.org/docs/pages/Raycaster.html). | Preferred challenger for intersecting pieces, close-up lighting or a shader-driven breakup. Keep a DOM command layer. The [CSS3DRenderer add-on](https://threejs.org/docs/pages/CSS3DRenderer.html) documents a 100% zoom limitation. |
| [PixiJS 3D](https://pixijs.com/3d/guides/getting-started/intro) | The beta extension adds a genuine 3D scene to PixiJS. [Container textures](https://pixijs.com/3d/guides/components/container-texture) can draw a live cost chart on a turning face. | Strong alternative if animated graphics on many faces become central. Pin a [compatible package pair](https://3d.pixijs.download/v0.1.0/docs/index.html). A [drag ending on its starting mesh can fire a tap](https://pixijs.com/3d/guides/components/interaction), so the gesture owner suppresses selection after travel. |
| [Babylon.js](https://doc.babylonjs.com/features/featuresDeepDive/mesh/interactions/picking_collisions/) | Integrated scene picking and a [modular build](https://doc.babylonjs.com/setup/frameworkPackages/es6Support/). | Revisit for a larger authored scene with many interactive assets. |
| [PlayCanvas](https://developer.playcanvas.com/user-manual/engine/) | A web game engine with an optional visual editor and entity systems. | Revisit for designer-authored levels. Use [AppBase](https://api.playcanvas.com/engine/classes/Application.html) to choose systems and handlers selectively. |
| [Godot web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) | A dedicated game project exported to WebAssembly and WebGL 2. Threaded export adds hosting requirements. | Consider for a standalone game with game-native scenes and controls. The current brief draws much of its value from browser text, sheets and links. |

For either canvas candidate, project the corners of each selectable face into the DOM using the same camera. Use the transformed button plane for focus and text. Cull back faces and gate obscured targets while pieces cross. A [nearest-hit check](https://threejs.org/manual/pages/align-html-elements-to-3d.html) can place a leader on the visible surface. A center ray alone cannot establish that a whole label fits. Route each tap to one control so an overlay and the canvas cannot apply the same edit twice.

## Code decisions that protect a choice

- **Catalog and commands.** Use stable IDs, readonly definitions checked with [`as const` and `satisfies`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html), runtime validation for imported data, and an [exhaustive union](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) of commands. A [pure reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer) owns accepted choices. A small error factory gives each recoverable condition a code, message parameters and a next action. Copy lives in the message catalog.
- **Gestures and pose.** A single pointer owns the current operation. Distinguish tap, orbit, slice preview and settle. Make each resting orientation an exact signed axis permutation with determinant +1. Interpolate only the motion between poses. A literal quarter-turn brings in a neighboring face. A row swap exchanges outcomes on the same face. Animate these as separate operations. A [transition generation](https://github.com/driftframestudios/source-of-truth-systems/blob/4f9f3d345d6b9ed97f2e3b6ff1a7ba69a55a9182/src/app/components/plate/sceneTransition.ts) retires old callbacks on a newer command, resize or cancellation.
- **Rules and rendering.** Adapt the [predicate and group Composite](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/src/app/services/cohortRules.ts) with a strategy per dimension. Use a shared tree traversal with typed handlers when evaluation and explanation need the same walk. That supplies the useful part of Visitor. Share immutable geometry and materials as flyweights, with per-tile state separate. Use a feedback loop for refining presets when visitor observations can inform a change.
- **Growth.** Index authored areas and edges once in linear time and space. Typical keyed lookup is constant time. A bounded rule walk visits at most its input nodes once per evaluation with constant-time predicates. A depth-first recursive walk uses stack space proportional to depth. Breadcrumbs grow with the selected path. Keep only the active cube and its transition peer in the scene, so per-frame geometry work stays independent of catalog depth. Canvas pixel cost grows with width × height × pixel ratio squared. [Cap the drawing buffer](https://threejs.org/manual/pages/responsive.html) before sacrificing type size.

## Smallest useful comparison

Ship the first labeled face and its commands with the entry route. Start independent route data and code together. Use [Vite's async dependency preloading](https://vite.dev/guide/features.html) and [React lazy loading](https://react.dev/reference/react/lazy) for the rule editor, detailed costing, richer presentation tools and optional renderer. Reserve the stage and keep the current controls active while the next view loads. [Request a frame](https://threejs.org/manual/pages/rendering-on-demand.html) for input, resize, asset readiness or an active spring. Let the still cube cast a shadow at rest.

Start with the [phone check and observed return path](production-visual-check.md#phone-check). Compare the CSS scene against one challenger only when a concrete shortfall appears. On one representative phone, cold-load the same production fixture, turn to a named face, open the child and change an assumption during presentation. Observe first readable and first operable choice, transferred bytes, delayed input, clipped labels and return to the chosen face. Reuse the same journey for an interrupted turn. A [field performance reference](https://web.dev/articles/vitals) complements these local measurements. Keep the renderer that preserves the decision while resolving the observed fault.

## Which patterns belong in the product

The interaction study uses browser modules to make the design easy to try. For the product, keep the full scenario in strict TypeScript behind the same browser controls. React binds the controls to the reducer. Vite builds the static assets. Web Animations and CSS own the first transitions. A damped spring can take over release velocity if the measured gesture needs it. Keep one animation owner per transform.

| Decision | Design and consequence |
| --- | --- |
| Describe choices | Use `as const satisfies` for an authored area map. Derive the area-key union from that map. Parse shared and hosted data at runtime. Keep endpoint IDs stable across translations. |
| Edit a scenario | A command union and pure reducer produce the next accepted state. Keep pointer movement and typed drafts local. Selectors derive the estimate and brief. A previous snapshot supports Undo. A hosted Undo saves the restored values as a new revision. |
| Report a problem | A factory returns a discriminated result such as `{code: 'paceRequired', field: 'pace', action: 'editPace'}`. The message catalog renders “Enter the number of reviews completed in a paid hour.” Focus the field and keep the prior comparison. Keep raw errors in the appropriate diagnostic channel. |
| Evaluate a rule | Represent a group or predicate as a Composite. Follow the existing `createRuleFactory` for ID allocation and `foldRule` for operations that need every child, such as a formatted explanation. Use an independent short-circuit evaluator. False decides AND, true decides OR and an unresolved input otherwise propagates. Negating unknown preserves unknown. Require an explicit condition for an editable empty group before it can select a decision. |
| Share repeated work | Use immutable catalog records, face geometry and paint as flyweights when the renderer would duplicate them. A flywheel is a feedback process. Here that can mean revising a preset after visitors repeatedly miss its consequence. The code needs a data record and a renderer, with a separate strategy only where behavior differs. |
| Change renderer or storage | A small adapter receives a pose, visible choices and focus target. It emits user intent. The same principle keeps URL, MySQL and presentation snapshots independent of camera state. Add a common renderer interface when a second renderer needs it. |

The [cohort implementation](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/src/app/services/cohortRules.ts) uses a two-valued evaluator and gives empty groups a defined meaning. Unknown input and an unfinished draft need the explicit behavior above for this product.

### How much work scales with the catalog

Let N be the records in a loaded area pack, E its edges, D the selected path length, R the rule nodes and H the rule depth.

- Indexing a pack and checking its graph take O(N + E) time and space with keyed adjacency lists. A lookup is typically O(1). Copying a path or rendering its breadcrumb takes O(D). A simple alias search scans the loaded index. Defer full topic content until someone opens it.
- A short-circuit rule evaluation takes O(R) worst-case time for constant-time predicates and O(H) recursion stack. A complete explanation can retain O(R) results plus emitted text. Build text in fragments and join once. Limit depth and size before recursive work.
- The scene keeps one active cube and at most one departing cube. Draw work depends on visible geometry. Eagerly expanding every child would grow as four to the power of depth. A WebGL color buffer uses space proportional to the rendering area times the square of the device pixel ratio, with extra costs for depth and multisampling.

### First paint and re-entry

Keep the entry question, initial choice labels, design tokens and basic turn controls in the entry build. Render immediately with a system fallback and CSS shapes. Load the local [display face](typography.md) independently. Reserve the reading font for long text. Reserve the cube footprint before data arrives. On a shared child link, start the relevant area import and route code together. Validate the selection before showing an accepted choice. Keep local exploration available while the optional workspace resumes.

Declare React lazy components at module scope. Start independent panel code and content loads on clear intent, such as focus on an opener. Use a local Suspense fallback and an error boundary. Reuse the accepted scenario when the panel closes. React caches the lazy load promise and result. Closing a drawer can release scene listeners and GPU resources, while loaded JavaScript normally remains in the module cache. A rejected import needs a fresh loading route or a deliberate reload with the draft preserved. Rerendering the same rejected component can repeat the error.

Record cold first contentful paint and the time a real opening choice responds on the same phone and network profile. A useful early failure is seeing a placeholder while a report bundle or database request blocks that choice. Inspect the request waterfall and the long task responsible before adding preload hints. Compare field Web Vitals separately from a lab recording. A production goal is good [Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile on mobile. The study establishes interaction feasibility. A physical phone and a production build are needed for a speed claim.
