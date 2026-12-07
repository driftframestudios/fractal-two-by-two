# Issue drafts

The current front is **Define the decision catalog and scenario commands**. It passes stable identifiers, fixtures, and transition rules to the matrix and URL issues. Hosting preparation can start once the client build contract settles. Finance and the spatial prototype receive an exercised planar journey. A receiving issue can start when its listed inputs are available.

Use the titles, milestone, labels, outcome and acceptance evidence below to open GitHub issues. Resolve the IDs into issue references when the issues are filed. Keep revisions and proof commands beside their source.

## Foundation

### ENG-01 · Define the decision catalog and scenario commands

**Labels** `area: model`, `enhancement`

**Outcome** Authors and the interface use one validated catalog of topics, constraint pairs, decisions and destinations.

**Scope** Define stable IDs for dimensions, endpoints, outcomes and edges. Model child decisions and terminal architectures as distinct destinations. Add a AI use cases pair, a second compatible pair, and a Model strategy and cost child. Implement select, reorder, replace, visit, return, and persona commands as atomic transitions.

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

**Acceptance** A child preview matches the four choices rendered after drilling in. A terminal inspection shows component responsibilities and an applicable evidence checkpoint. Business leadership and AI engineering modes preserve topic, selected outcome, history and cost inputs when switched. Entry defaults apply to fresh visits. Escape or the return affordance restores focus consistent with the active layout.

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

**Scope** Complete Data and context, Retrieval and grounding, Access and approvals, and Data governance and isolation. Define scenario-specific pairs for freshness and synthesis depth, filter selectivity and error budget, authority and reversibility, isolation granularity and content trust. Use representative content and read-only scenario fixtures. Make data scope, human authority and recovery conditions visible in each applicable outcome.

**Acceptance** Every supported pair resolves to four reviewed outcomes and every topic resolves from the picker. Intentional navigation links resolve and their parent returns preserve context. A scoped-read example distinguishes discovery, approval and execution. Architectural protocol claims carry version and evidence standing, while an open condition links to the repository's verification item.

### ENG-09 · Publish evaluation, traffic and delivery-review topics

**Labels** `area: model`, `enhancement`

**Receives** ENG-01, ENG-05 and an accepted first catalog slice. Runs alongside ENG-08.

**Outcome** Visitors compare feedback cadence, traffic shape and human review capacity as deployment constraints.

**Scope** Complete Evaluation and monitoring, Performance and scale, and Software delivery and change control. Include deterministic checks and recorded scenarios, a bounded scheduled-evaluation option, admitted work and request-coalescing options, and reviewable change slices. Use seeded numeric assumptions with visible units and standing.

**Acceptance** A visitor explains what each illustrated check establishes and who owns the next decision. A high fan-out example exposes capacity assumptions and a recovery route. A delivery example surfaces time and evidence available for review. A catalog validation reports reachability and all nine maintainable topic IDs across ENG-01, ENG-08 and ENG-09. Proposed thresholds and verified findings retain their respective labels.

## Investment workbench

### ENG-10 · Compare initiative funding in a pull-out drawer

**Labels** `area: economics`, `enhancement`

**Receives** ENG-06, ENG-07 and the human-work calculator from ENG-23.

**Outcome** Teams compare a baseline, pilot and rollout while keeping ongoing operating costs connected to the matrix.

**Scope** Model one-time implementation and training, recurring cost, review capacity and reserve on an explicit horizon with line-item ownership. Adapt exact inputs, steppers and optional tactile dials. Add accepted versus draft state, Apply, Cancel and Undo. Put investment assumptions in a desktop side drawer and a compact sheet or inline detail.

**Acceptance** Independently calculated fixtures reproduce the three totals and expose partial valuation when an input is unknown. Staffing and review labor each reconcile to their assigned line items. Cancel, interrupted drag, drawer reopen and phone reflow preserve the appropriate state. Optional financing metrics have an explicit cash-flow convention and warrant their own issue if they change the decision.

## Delivery and spatial exploration

### ENG-11 · Verify a repeatable hosted release

**Milestone** Foundation. **Labels** `area: delivery`, `enhancement`

**Receives** ENG-02 for packaging. The hosted visitor smoke receives an accepted interactive slice, the sandbox from ENG-13, and independent documentation from ENG-21.

**Outcome** A maintainer can build, identify, preview, and recover a release using the repository's hosting route.

**Scope** Apply the static build first. If the receiving host expects uploaded Node.js source, use a tracked-source ZIP, pinned runtime, explicit build/start entry and supplied `PORT`. Bind the package to its accepted commit and checksum. Record application rollback and any independent data operation as separate authorities.

**Acceptance** A clean local serve verifies direct share links, asset loading and the supported base path. The release candidate record includes revision, artifact digest, scope and recovery. An operator observes the active host route and one published share link before the release claims hosted behavior.

### ENG-12 · Compare planar controls and axonometric slice turns

**Milestone** Spatial exploration. **Labels** `area: spatial`, `spike`, `accessibility`

**Receives** ENG-04, ENG-05 and ENG-07.

**Outcome** A maintainer can decide whether spatial turns improve orientation and constraint discovery.

**Scope** Run matched tasks in the planar matrix and a DOM/CSS or SVG axonometric prototype. Define which adjacent face owns a real alternate decision view. Test a labeled row or column move, a canceled gesture, one reversible slice turn, and return to the parent decision. Record a mobile fallback and measured device costs. Compare equal square layout and isometric projection. A further renderer receives its own decision when the comparison identifies a concrete unmet requirement.

**Acceptance** Both receivers produce equal scenario state for equivalent commands. Compare successful task completion, axis recognition, errors, time, return-path comprehension and rendering cost. Include keyboard, touch, layout and reduced-motion observations. Record the chosen continuation and evidence that would reopen it.

### ENG-13 · Implement the 24-hour hosted scenario sandbox

**Milestone** Foundation. **Labels** `area: delivery`, `area: model`, `enhancement`

**Receives** The canonical scenario codec and client build.

**Outcome** A visitor can opt into a private-to-that-browser workspace, reload the last accepted scenario, and reset it.

**Scope** Use server-owned expiry and origin, scoped MySQL storage, an additive setup path, and finite GraphQL operations. Save uses expected revision and command identity. Retain drafts for retry or explicit export after an uncertain return.

**Acceptance** Exercise a disposable real-engine database and the HTTP boundary. Verify the exact expiry instant, independent browser and origin scopes, idempotent replay, stale races, rollback, restart, reset and physical cleanup. Verify setup, reload retention and ordinary redeploy on the receiving host. Keep hosted evidence and the app rollback route with ENG-11.

### ENG-14 · Open a quadrant as its own decision cube

**Milestone** Spatial exploration. **Labels** `area: spatial`, `area: matrix`, `accessibility`

**Receives** ENG-04, ENG-05, ENG-07, ENG-12 and ENG-22.

**Outcome** A visitor can locate a face, rotate a slice and enter or leave a nested 2×2×2 decision.

**Scope** Render one active node and transition peer, square face tiles, floating DOM labels and direct face controls. Implement reversible parent navigation, a shared pointer vocabulary, interruption and immediate presentation. Include the flat square and isometric receivers.

**Acceptance** An authored path reaches depth two and returns to the exact parent outcome. An accepted slice turn, alternative button and keyboard route settle on equivalent domain state. Late animations leave newer choices in control. Camera changes preserve the scenario. Inspect 3D carrier geometry, label clipping, touch and reflow.

### ENG-15 · Connect the rule builder and the cube

**Milestone** Decision catalog. **Labels** `area: model`, `area: matrix`, `enhancement`

**Receives** ENG-01, ENG-04 and the admitted scenario codec.

**Outcome** A visitor can express a decision as a rule and see the same result through the cube where the two representations overlap.

**Scope** Reuse a bounded typed Boolean draft and pure evaluator pattern. Translate finite admitted pairs and expose ambiguity or an unresolved condition for richer expressions. Keep draft, accepted rule and renderer state separately owned.

**Acceptance** All four outcomes of a pair agree across views and round-trip. A nested disjunction, unknown value, or extra constraint retains its full meaning through a view switch and export. Rejected or ambiguous input leaves an editable working draft.

### ENG-16 · Build a shared business and engineering decision brief

**Milestone** Interactive slice. **Labels** `area: model`, `area: economics`, `enhancement`

**Receives** ENG-01, ENG-05 and ENG-06.

**Outcome** A business owner and an engineer can compare the same evidence, consequences, and alternatives side by side.

**Scope** Give the brief a typed observation, impact path, assumptions, baseline, options, standing, owner and review condition. Exercise an illustrative operational-exposure example and a counterexample where the engineering metric leaves business impact open.

**Acceptance** Both readings retain evidence qualifications, units and accountable authority. The independently computed monetary example matches its stated horizon, and uncertainty remains legible. Switching persona preserves the accepted scenario and brief identity.

### ENG-17 · Preview and apply scenario presets

**Milestone** Interactive slice. **Labels** `area: matrix`, `area: model`, `enhancement`

**Receives** ENG-04 and ENG-16. Spatial motion can receive ENG-14 later.

**Outcome** A visitor can see what a preset changes, apply it as one edit, and undo it.

**Scope** Version examples and proposals. Show a before/after preview with a short visual assembly and proposed changes to constraints, choices and assumptions. Give Apply and Cancel explicit controls.

**Acceptance** Final preview and accepted result agree for the same valid base. Cancel, reduced motion, stale bases, interruption and Undo retain the correct accepted state. Exactly one accepted command enters history when Apply succeeds.

### ENG-18 · Add interpretive lenses and change modeling

**Milestone** Investment workbench. **Labels** `area: model`, `area: economics`, `enhancement`

**Receives** ENG-10 and ENG-16. Runs alongside ENG-19.

**Outcome** A team can look at a decision through reliability, exposure, evidence, or adoption and plan an intervention.

**Scope** Version lens prompts and optional emphasis. Add one change example with affected actors, work, support, readiness, checkpoints and an accountable owner. Connect accepted work changes to priced quantities.

**Acceptance** Switching lenses alone preserves accepted constraints and money. An accepted work proposal changes the investment by an independently calculated amount and reverses through Undo. Scenario export retains lens identity, planned support and evidence standing.

### ENG-19 · Publish the scenario table and presentation formats

**Milestone** Decision catalog. **Labels** `area: matrix`, `area: economics`, `accessibility`

**Receives** ENG-06 and ENG-16. Optional workbench values arrive from ENG-10 and ENG-18.

**Outcome** A visitor can inspect the current setup at a glance and carry it into a briefing or evidence review.

**Scope** Use an accepted snapshot for a native current/baseline table and the Briefing, Evidence review and Report formats. Preserve concise status, precise numeric alignment and a clear data owner for each field.

**Acceptance** Axis values, cost units, brief assumptions and accepted revision agree across views and export. A visitor switches formats without losing the source section. The table stays readable at mobile width, and focus returns to the trigger.

### ENG-20 · Guide visitors through one complete decision

**Milestone** Interactive slice. **Labels** `area: matrix`, `accessibility`, `enhancement`

**Receives** ENG-05, ENG-06 and ENG-16. Preset and later spatial scenes improve the same chapter when available.

**Outcome** A new visitor can change a constraint, interpret both readings, and see how human work affects the estimate.

**Scope** Use the actual controls, named scene requests, settled readiness, a short reading interval and re-entry. Offer Watch, stepwise navigation and immediate direct exploration. Explicit adoption imports a draft example.

**Acceptance** Manual takeover cancels queued camera and selection effects. Pause, close, replay, responsive changes and reduced motion preserve visitor agency. The closing step leaves the scenario in an operable state. Adoption offers recovery of the prior draft.

### ENG-21 · Serve the learning pages and no-script entry

**Milestone** Foundation. **Labels** `area: delivery`, `documentation`, `accessibility`

**Receives** ENG-02.

**Outcome** Visitors reach the glossary, examples and developer documentation from the app and while scripts are disabled.

**Scope** Build independent HTML learning pages with a shared link from the application, Guide and no-script summary. Connect selected outcomes and assumptions to maintained public learning destinations through a curated content map.

**Acceptance** A built browser with JavaScript disabled has a visible summary, working docs and glossary links, and a hidden loading carrier. Direct requests work at the hosted base path. Authored public links resolve, preserve scenario state, and carry resource standing.

### ENG-22 · Compare expressive color and motion against the instrument baseline

**Milestone** Spatial exploration. **Labels** `area: spatial`, `spike`, `accessibility`

**Receives** The first usable edge-control and cube fixture. Runs alongside ENG-12.

**Outcome** A maintainer can select an expressive palette and effects that preserve control, readability and orientation.

**Scope** Compare baseline and saturated faces on matched choices, then compare gesture motion. Include fold, separation and spring settlement candidates. Keep accessible states and labels shared.

**Acceptance** Record decision-area recognition, selection, error, return-path and cost comprehension alongside actual composed contrast, focus, touch, forced colors, frame pacing and reduced-motion behavior. Preserve a candidate snapshot, evidence boundary and decision.

### ENG-23 · Estimate dollars per review from hourly rate and throughput

**Milestone** Investment workbench. **Labels** `area: economics`, `enhancement`

**Receives** ENG-06. Supplies unit cost and staffing quantities to ENG-10.

**Outcome** A visitor who knows pay and work pace can price one review and understand monthly human effort.

**Scope** Add exact hourly rate, tasks per hour or minutes per task, active versus paid-time basis, and optional utilization. Show cost per reviewed task, cost per incoming request, hours and funded-capacity gap. Fit reusable pure pricing and capacity logic and adapt tactile inputs to the shared draft command.

**Acceptance** USD 100/hour and 20 reviews/hour produce USD 5 per review. At 10,000 reviews, the result is 500 paid hours and USD 50,000. An 80% utilization scenario with 20 productive tasks/hour produces USD 6.25 per review. Unknowns, zero rates or demand, zero throughput, multi-stage labor and round-trip settlement have independent cases. Cost enters the accepted receipt once.
