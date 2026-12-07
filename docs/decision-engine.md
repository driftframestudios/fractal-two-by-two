# Decision engine direction

## First visitor journey

A visitor starts at AI use cases, chooses a quadrant, adjusts a constraint from the matrix edge, and opens Model strategy and cost. The cost receipt shows which assumptions make human verification expensive. The visitor switches persona and shares the same decision with a colleague. The role views are **Business leadership** and **AI engineering**. Both start at AI use cases during the first slice. Data and context can become the fresh-entry default for AI engineering after the catalog expands. A shared URL restores its selected area in either role.

The first release proves one complete path and at least one terminal architecture. The catalog then grows to nine maintained decision topics, each with a stable identity, explicit choice pairs, four authored outcomes for each supported pair, and a return path. A topic picker makes all shipped topics reachable. Evidence-backed cross-topic links add progressive depth.

## Matrix and interaction

A dimension describes an upstream constraint and carries a stable ID, ordered endpoints, and persona-specific labels. An admitted pair supplies four outcome IDs. A cell owns an explanation and a typed destination, either a child decision or a terminal architecture. A terminal preview names components or responsibilities. A child preview shows the actual four choices at its destination. Evidence items, explicit uncertainties, and the accountable decision owner travel with the recommendation where relevant.

A row or column edge offers a **Swap rows** or **Swap columns** action. This reverses endpoint order and moves each existing outcome with its semantic coordinate. **Replace row constraint** and **Replace column constraint** sit on the edges and offer compatible dimensions. The native selects invoke the same commands. Replacement looks up a separately authored four-outcome mapping. Preserve the selected outcome if the new pair contains it, otherwise clear the selection and invite an explicit choice. Treat axis transposition as a separate action if it earns a place during prototyping. A pair qualifies for interaction once its four outcomes are authored and validated.

The product target is an angled, recursive 2×2×2 cube with square face tiles. The first implementation proves the same commands in a square flat grid with an isometric preview. A selected quadrant can open into its own cube. Visible controls and overlay labels keep the axes, decision area, preset and view choices close to the geometry. The [cube interaction contract](cube-experience.md) defines turns, drill-in, rule translation, animation cancellation and responsive parity.

Desktop keeps the matrix, selected explanation, and cost summary in view where space permits. Tablet retains edge controls and moves the supporting content into a below-grid region or bottom sheet. Mobile reserves space for labeled edge actions, keeps a compact 2×2 overview where it fits, and gives full detail to the selected quadrant below it. A narrow stacked view retains explicit row and column text. Place the cost trigger near the grid across layouts. Preserve selected dimensions, outcome ID, path, accepted costs, and unfinished editor input when the layout changes. Return focus to a stable trigger when a sheet closes. Support native scroll, keyboard input, forced colors, and reduced motion.

## State and content

Use a pure TypeScript reducer and authored catalog. Keep serializable scenario state under one owner and derive labels, previews, breadcrumbs, and cost results. Persist stable topic, dimension, endpoint and outcome IDs. Store edge IDs for visited paths, since the same topic can have several parents. Persona affects language and fresh-entry defaults. A versioned interpretive lens changes emphasis and prompts. The [decision brief](decision-brief.md) binds shared evidence to audience, scenario and presentation. Theme, transient editor focus, camera orientation and unfinished input remain local. Person-specific secrets and identifiers stay in their authorized source. Share payloads carry curated scenario IDs and values the visitor explicitly chooses to share.

Version both the URL format and the decision catalog. Bound and validate the payload, canonicalize default values, and preserve an explicit recovery path for stale or malformed links. Use browser history for committed navigation and coalesce a continuous control gesture into one history entry. Publish a versioned JSON scenario format if bounded URL state reaches its practical size limit. Pin a rate-card ID and version so a saved receipt remains reproducible when a catalog changes.

| Topic | Constraint pair to validate | Decisions visitors can compare |
| --- | --- | --- |
| AI use cases | Task predictability × Verification effort | Rules, bounded assistance, reviewed automation, or human-led handling |
| Model strategy and cost | Request volume × Response window | Pay-per-use routing, batch, provisioned capacity, or selective escalation |
| Data and context | Freshness requirement × Synthesis depth | Curated context, live lookup, or multistep synthesis |
| Retrieval and grounding | Filter selectivity × Error budget | Grounding, access-filtered retrieval, and reranking |
| Access and approvals | Authority needed × Reversibility | Scoped reads, human approval, reversible writes, or human execution |
| Evaluation and monitoring | Failure consequence × Feedback window | Deterministic PR checks, replay, and deeper scheduled evaluation |
| Performance and scale | Fan-out × Duplicate demand | Request budgets, queues, coalescing, and isolation |
| Data governance and isolation | Isolation granularity × Content trust | Tenant-scoped retrieval, policy filtering, and segregated processing |
| Software delivery and change control | Change coupling × Review capacity | Reviewable change slices, machine evidence, staged review, and rollback |

Model and provider names, protocols, validation libraries, and price tiers belong to outcome descriptions or versioned assumptions. Thresholds carry units and scenario context. Keep proposed options, checked facts, and simulated values individually identifiable. Maintain an architecture card with operating conditions, alternative, owner, material risk, review checkpoint, and evidence needed to advance.

## Cost and financing

Keep a compact monthly receipt beside the matrix and place assumptions in an optional pull-out drawer. Make request period, currency, model input and output rates, request routing, cache semantics, retrieval, fixed infrastructure, reviewer share, minutes, and hourly rate explicit. For the first slice, a flat model rate and one currency can exercise the contract with illustrative defaults. Semantic cache hits reduce billed model requests under that scenario. The review calculation uses eligible volume and an explicit review fraction. A cache hit rate and an auto-approval rate describe different events.

For example, 100,000 requests per month, 20% cache hits, 2,500 tokens per billed request at USD 2 per million tokens, USD 100 fixed infrastructure, USD 0.001 retrieval per incoming request, and 10% human review at three minutes and USD 100/hour give USD 400 inference, USD 200 infrastructure, USD 50,000 review and USD 50,600 total. Show review hours alongside cost. Round at a declared settlement point. An unknown price or rate leaves the affected subtotal and overall completeness visible. Express a review-to-inference alert with a configurable threshold and an explicit zero-inference case.

The Human work drawer derives dollars per review from hourly rate and throughput with the time basis visible. The [calculator and initiative brief](decision-brief.md#human-work-calculator) cover units, funded capacity and reuse. The investment workbench compares baseline, pilot, and rollout. One-time implementation and training, recurring operating costs, staffed capacity, reserve, and financing cash flows each have an owning period and category. Reuse the same operating receipt as an input and reconcile totals before introducing NPV, payback, or sensitivity. Exact fields and increment buttons provide the same effect as tactile dial gestures. An edited draft can be applied, canceled, or recovered independently of the accepted baseline.

## Implementation and evidence

Start with strict TypeScript, React, Vite, CSS Grid and CSS custom properties, plus Tailwind where the receiving design system already uses it. Pin Node, the package manager, and dependencies at scaffold time. Use native buttons and selects, with an accessible dialog primitive when a drawer needs modal behavior. DOM and CSS/SVG carry the first planar and axonometric prototypes. Consider a dedicated 3D renderer after the spatial comparison establishes a worthwhile interaction and records a measured device budget.

Start with a static build, checked-in versioned fixtures, pure reducers and cost functions, and a small Playwright browser suite. The hosted release adds an optional [24-hour GoDaddy/MySQL sandbox](hosted-sandbox.md) through finite persisted GraphQL operations. Publish the [learning and developer docs](learning-and-glossary.md) as independently readable static HTML. A hosted release carries an accepted source revision, artifact digests, startup and direct-link smoke checks, and operator-observed persistence.

The first release checks the graph and fixture schema, cost reconciliation, link round-trip and recovery, persona parity, row and column movement, and a short visitor journey on desktop, tablet, and mobile. Add a named observation for keyboard, touch, contrast, and reduced motion. Use wider browser and visual checks for changed states and release candidates. Evidence records the fixture and revision, action, expected result, observed result, and the supported scope of the claim.
