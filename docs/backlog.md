# Issue drafts

The current front is **Define the decision catalog and scenario commands**. It passes stable identifiers, fixtures, and transition rules to the matrix and URL issues. Hosting preparation can start once the client build contract settles. Finance and the spatial prototype receive an exercised planar journey. A receiving issue can start when its listed inputs are available.

Use the titles, milestone, labels, outcome and acceptance evidence below to open GitHub issues. Resolve the IDs into issue references when the issues are filed. Keep revisions and proof commands beside their source.

## Foundation

### ENG-01 · Define the decision catalog and scenario commands

**Labels** `area: model`, `enhancement`

**Outcome** Authors and the interface use one validated catalog of topics, constraint pairs, decisions and destinations.

**Scope** Define stable IDs for dimensions, endpoints, outcomes and edges. Model child decisions and terminal architectures as distinct destinations. Add a Task Triage pair, a second compatible pair, and a Model Economics child. Implement select, reorder, replace, visit, return, and persona commands as atomic transitions.

**Acceptance** Fixtures independently establish the four outcomes for each pair. Reversing either axis twice restores the original semantic layout. Replacing a dimension loads the authored four outcomes. Selection follows an outcome ID that survives and clears when the ID has no match. Validation reports duplicate IDs, unresolved references, repeated dimensions, incomplete mappings, and any invalid cycle according to the catalog policy. An invalid command preserves the accepted scenario and names the valid continuation. ENG-03 and ENG-04 receive the catalog and transition fixtures.

### ENG-02 · Establish the client build and focused checks

**Labels** `area: delivery`, `enhancement`

**Outcome** A collaborator can install the pinned toolchain, run the local client, and reproduce its production output.

**Scope** Set up strict TypeScript, React and Vite with a lockfile. Document development, typecheck, test and build commands. Add the smallest GitHub Actions check that runs the deterministic suite and static build from a clean checkout.

**Acceptance** A fresh checkout installs with the frozen lockfile, starts locally, and builds a servable artifact. A failed check identifies the command and job. Base-path behavior is explicit. A clean production smoke test opens the entry URL and reports the artifact revision. ENG-11 receives the build contract.

### ENG-03 · Round-trip scenarios through share links

**Labels** `area: model`, `enhancement`

**Receives** ENG-01 and ENG-02.

**Outcome** A colleague opens a copied link and sees the same authored dimensions, outcome, visited path, and accepted shareable assumptions.

**Scope** Add a bounded canonical codec with URL and catalog versions. Derive breadcrumbs from the traversed edges. Define history for navigation and committed input edits. Give stale and invalid inputs a working default with recovery guidance. Keep local drafts, camera state, and theme in the receiving browser.

**Acceptance** Encode and decode a fixture through a fresh browser page. Back and Forward restore a committed path. Two parent paths to one child retain distinct breadcrumbs. Old, oversized, and invalid fixtures exercise the explicit recovery rules. A continuous gesture creates one committed edit. The supported share payload and version appear in the contract.

## Interactive slice

### ENG-04 · Swap rows and columns from the matrix

**Labels** `area: matrix`, `accessibility`, `enhancement`

**Receives** ENG-01 and ENG-02.

**Outcome** Visitors can reverse each axis and replace either constraint from the matrix, with native select controls for the same choices.

**Scope** Place labeled swap and replace controls beside their respective endpoints. Keep candidate options scoped to compatible pairs. Use the same command for edge and select receivers. Preserve the spatial reading of the four cells and explicit row and column labels.

**Acceptance** On an asymmetric fixture, each reversal moves the correct two outcomes on both edges. A replacement changes all four according to the authored pair. The alternate controls produce byte-equivalent scenario state. Touch, keyboard, and visible focus support the complete route, with one settled state announcement per command. An optional drag prototype earns separate review through equivalent results and cancellation evidence.

### ENG-05 · Show child decisions and persona translations

**Labels** `area: matrix`, `enhancement`

**Receives** ENG-04 and the shared path in ENG-03.

**Outcome** Visitors see where a quadrant leads and read its operating and architectural meanings in the same scenario.

**Scope** Show a child matrix preview or architecture component summary on each cell. Give inspection and drill-in distinct controls with clear labels. Place the counterpart persona explanation next to the selected decision. Offer an accessible return to the originating cell.

**Acceptance** A child preview matches the four choices rendered after drilling in. A terminal inspection shows component responsibilities and an applicable evidence checkpoint. Executive and architect modes preserve topic, selected outcome, history and cost inputs when switched. Entry defaults apply to fresh visits. Escape or the return affordance restores focus consistent with the active layout.

### ENG-06 · Calculate monthly cost and human verification

**Labels** `area: economics`, `enhancement`

**Receives** ENG-01 and ENG-02.

**Outcome** Visitors can reproduce what a scenario costs per month and see the hours and dollars associated with review.

**Scope** Implement pure calculation and admission functions for incoming requests, semantic-cache coverage, billed tokens, unit rates, retrieval, base infrastructure, review fraction, review minutes and hourly labor. Publish illustrative rate-card identity, date, units, and formula. Render a compact cost receipt with editable assumptions and explicit completeness.

**Acceptance** The hand-calculated example in the product contract reconciles to USD 50,600 and 500 review hours. Cases cover cache extremes, zero review, zero inference, unknown prices, currency/period labeling and the settled rounding rule. Dial or exact-field edits result in the same accepted reading. The receipt and any export display the same values for the same committed scenario.

### ENG-07 · Preserve the decision journey across viewport changes

**Labels** `area: matrix`, `accessibility`, `enhancement`

**Receives** ENG-03 through ENG-06.

**Outcome** A visitor edits a scenario, reads its cost, and returns from a deeper decision on desktop, tablet and mobile.

**Scope** Use a desktop supporting rail, tablet below-grid panel or sheet, and mobile selected-cell detail with a compact overview or labeled stacked fallback. Define focus restoration, native scroll, keyboard and pointer routes, forced colors, and reduced-motion behavior. Adopt semantic paint roles for Dark, Light and High contrast.

**Acceptance** A representative browser journey covers 320, 768 and 1280 CSS pixels, one touch path, and a switch across a layout boundary. Path, selection and the unfinished input survive. The matrix and drawer remain operable under reduced motion, keyboard navigation and zoom. Scoped contrast checks cover actual readable/interactive states. WebKit and at least one physical touch observation qualify the release candidate.

## Decision catalog

### ENG-08 · Publish the context, retrieval, action and isolation topics

**Labels** `area: model`, `enhancement`

**Receives** ENG-01, ENG-05 and an accepted first catalog slice.

**Outcome** Visitors compare knowledge freshness, synthesis, retrieval precision, action authority, and tenant boundaries through authored decisions.

**Scope** Complete Knowledge and Context, Retrieval and Precision, Action Authority, and Tenant Isolation. Define scenario-specific pairs for freshness and synthesis depth, filter selectivity and error budget, authority and reversibility, isolation granularity and content trust. Use representative content and read-only scenario fixtures. Make data scope, human authority and recovery conditions visible in each applicable outcome.

**Acceptance** Every supported pair resolves to four reviewed outcomes and every topic resolves from the picker. Intentional navigation links resolve and their parent returns preserve context. A scoped-read example distinguishes discovery, approval and execution. Architectural protocol claims carry version and evidence standing, while an open condition links to the repository's verification item.

### ENG-09 · Publish evaluation, traffic and delivery-review topics

**Labels** `area: model`, `enhancement`

**Receives** ENG-01, ENG-05 and an accepted first catalog slice. Runs alongside ENG-08.

**Outcome** Visitors compare feedback cadence, traffic shape and human review capacity as deployment constraints.

**Scope** Complete Evaluation Strategy, Traffic and Concurrency, and Delivery and Review. Include deterministic checks and recorded scenarios, a bounded scheduled-evaluation option, admitted work and request-coalescing options, and reviewable change slices. Use seeded numeric assumptions with visible units and standing.

**Acceptance** A visitor explains what each illustrated check establishes and who owns the next decision. A high fan-out example exposes capacity assumptions and a recovery route. A delivery example surfaces time and evidence available for review. A catalog validation reports reachability and all nine maintainable topic IDs across ENG-01, ENG-08 and ENG-09. Proposed thresholds and verified findings retain their respective labels.

## Investment workbench

### ENG-10 · Compare initiative funding in a pull-out drawer

**Labels** `area: economics`, `enhancement`

**Receives** ENG-06 and ENG-07.

**Outcome** Teams compare a baseline, pilot and rollout while keeping ongoing operating costs connected to the matrix.

**Scope** Model one-time implementation and training, recurring cost, review capacity and reserve on an explicit horizon with line-item ownership. Adapt exact inputs, steppers and optional tactile dials. Add accepted versus draft state, Apply, Cancel and Undo. Put investment assumptions in a desktop side drawer and a compact sheet or inline detail.

**Acceptance** Independently calculated fixtures reproduce the three totals and expose partial valuation when an input is unknown. Staffing and review labor each reconcile to their assigned line items. Cancel, interrupted drag, drawer reopen and phone reflow preserve the appropriate state. Optional financing metrics have an explicit cash-flow convention and warrant their own issue if they change the decision.

## Delivery and spatial exploration

### ENG-11 · Verify a repeatable hosted release

**Milestone** Foundation. **Labels** `area: delivery`, `enhancement`

**Receives** ENG-02 for packaging. The hosted visitor smoke receives an accepted interactive slice.

**Outcome** A maintainer can build, identify, preview, and recover a release using the repository's hosting route.

**Scope** Apply the static build first. If the receiving host expects uploaded Node.js source, use a tracked-source ZIP, pinned runtime, explicit build/start entry and supplied `PORT`. Bind the package to its accepted commit and checksum. Record application rollback and any independent data operation as separate authorities.

**Acceptance** A clean local serve verifies direct share links, asset loading and the supported base path. The release candidate record includes revision, artifact digest, scope and recovery. An operator observes the active host route and one published share link before the release claims hosted behavior.

### ENG-12 · Compare planar controls and axonometric slice turns

**Milestone** Spatial exploration. **Labels** `area: spatial`, `spike`, `accessibility`

**Receives** ENG-04, ENG-05 and ENG-07.

**Outcome** A maintainer can decide whether spatial turns improve orientation and constraint discovery.

**Scope** Run matched tasks in the planar matrix and a DOM/CSS or SVG axonometric prototype. Define which adjacent face owns a real alternate decision view. Test a labeled row or column move, a canceled gesture, one reversible slice turn, and return to the parent decision. Record a mobile fallback and measured device costs. A full 3D renderer receives its own decision if the CSS/SVG prototype reaches a concrete limit.

**Acceptance** Both receivers produce equal scenario state for equivalent commands. Compare successful task completion, axis recognition, errors, time, return-path comprehension and rendering cost. Include keyboard, touch, layout and reduced-motion observations. Record the chosen continuation and evidence that would reopen it.

### ENG-13 · Evaluate a shared scenario API

**Milestone** Decision catalog. **Labels** `area: delivery`, `spike`

**Receives** The scenario codec and a concrete shared-catalog or durable-workspace use case.

**Outcome** A maintainer can choose a persistence boundary that serves a demonstrated collaboration need.

**Scope** Compare checked-in fixtures, snapshot export, and a server-owned versioned scenario. For a server candidate, define a small finite GraphQL operation set, scoped identity and projection, and an explicit revision/retry contract.

**Acceptance** A decision record names the receiving workflow, which party owns every field, and the prospective scope and recovery observations. A server implementation follows a separate feature issue after that boundary is accepted.
