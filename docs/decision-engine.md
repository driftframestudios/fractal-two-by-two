# How the decision engine works

## First visitor journey

Start with a question a team can use on a call. **If AI drafts the answer, who checks it?** On the floating cube, select **Review together**. The explanation pairs an engineering choice with the work it creates. Open **Human work**, change the pace from 20 to 16 reviews per paid hour and watch the monthly estimate move from about $50,000 to $62,500. The team can now ask whether the extra 125 hours are available. The [worked example](decision-brief.md#human-work-calculator) shows the inputs.

The first implementation follows that choice into model strategy, offers a terminal architecture and returns to the point of departure. Business leadership and AI engineering can read the same case together. The [cube map](cube-experience.md) gives every decision area a home and a direct selector. The [interaction study](../study/index.html) explores turning, inspecting, estimating and presenting. The sections below describe the product to build.

## One decision, several levels of detail

A named block inside a quadrant answers “What would we actually do?” A second label names the technology behind that work. Keep the business consequence, engineering mechanism, simpler alternative, evidence and person responsible together. The [technical field guide](technical-field-guide.md) sets the depth for each surface, with [source and access examples](research/technical-coverage.md) and [a worked handoff](research/shared-decisions.md).

## Matrix and interaction

A constraint has an ID, ordered endpoints and labels for each audience. Each supported pair maps every endpoint intersection to an authored outcome. Each outcome explains a recommendation, an alternative and the conditions that would change the choice. A preview shows the next decision or the responsibilities of a terminal architecture. A route to another area can bring a neighboring face forward. A child edge opens a nested decision.

**Swap rows** and **Swap columns** reverse the order while moving each outcome with its endpoints. Replacing a constraint changes the question. The edge arc and native selector offer compatible alternatives with a complete mapping. Keep a selected outcome when its ID survives. Otherwise invite a new choice and keep the prior scenario available through Undo.

The primary view is a real CSS 3D assembly with a prominent front face, selectable square tiles and on-face text. The same commands work in the square grid, the isometric view and the accessible control list. Use the [Showcase controls](cube-experience.md#showcase) for a discussion and the [scenario table and report](decision-brief.md#scenario-summary-and-presentations) for a stable handoff.

## State and content

Use a pure TypeScript reducer and authored catalog. Keep serializable scenario state under one owner and derive labels, previews, breadcrumbs, and cost results. Persist stable area, dimension, endpoint and outcome IDs. Store edge IDs for visited paths, since the same area can have several parents. Persona changes the wording and technical depth. A fresh visit begins at AI use cases. A versioned interpretive lens changes emphasis and prompts. The [decision brief](decision-brief.md) binds shared evidence to audience, scenario and presentation. Theme, transient editor focus, camera orientation and unfinished input remain local. Person-specific secrets and identifiers stay in their authorized source. Share payloads carry curated scenario IDs and values the visitor explicitly chooses to share.

A [view link](view-links.md) opens the same reading and projection around the accepted decision. Version both the URL format and the decision catalog. Bound and validate the payload, canonicalize default values, and preserve an explicit recovery path for stale or malformed links. Use browser history for committed navigation and coalesce a continuous control gesture into one history entry. Publish a versioned JSON scenario format if bounded URL state reaches its practical size limit. Save the rate-card ID and version with a scenario so a colleague can reopen the original assumptions.

The [axis map](decision-axes.md) defines the default pairs, business questions, technical qualifications and compatible alternatives. The first face compares Determinism with Verification effort. A visitor can transpose the face with **Swap axes** and see the same conditions in **Read the matrix**.

Model and provider names, protocols, validation libraries, and price tiers belong to outcome descriptions or versioned assumptions. Thresholds carry units and scenario context. Keep proposed options, checked facts, and simulated values individually identifiable. Maintain an architecture card with operating conditions, alternative, owner, material risk, review checkpoint, and evidence needed to advance.

## Cost and financing

The small reading on the cube answers “What changes if we do this?” The drawer shows why. Give volume, period, currency, rates, routing, caching, retrieval, fixed infrastructure and review their own units. A cache hit can skip a model call. Human review follows its own eligible population. In this example, the review sample is drawn from all incoming requests, including cache hits.

| Monthly example | How it is estimated | Rounded result |
| --- | --- | ---: |
| Model calls | 100,000 requests with 20% served from cache | 80,000 calls |
| Inference | 2,500 tokens per call at $2 per million tokens | $400 |
| Infrastructure | $100 fixed plus $1 per 1,000 incoming requests for retrieval | $200 |
| Human review | 10% of incoming requests at 20 reviews per paid hour and $100 per hour | 500 hours · $50,000 |
| Monthly operating cost | Inference, infrastructure and review | $50,600 |

Compute from the stated assumptions, then round for display. Keep unknown prices visible beside the affected subtotal. The [decision brief](decision-brief.md) covers funded work, incremental spending and the effect of a pilot. Keep the operating estimate separate from the timing of any financing payments.

## Implementation and evidence

Use strict TypeScript, React, Vite, CSS 3D, SVG and native controls. The first decision is available from static assets. A pure reducer owns committed changes. The [architecture spike](research/architecture.md) sets the loading strategy, renderer choice and performance questions. [Design tokens](../study/design.mjs) supply shared space and matched paint roles.

A hosted release adds an optional [24-hour GoDaddy/MySQL workspace](hosted-sandbox.md) with finite GraphQL operations and [independent learning pages](learning-and-glossary.md). Follow the [maintainer runbook](maintainer-runbook.md#check-and-hand-back) for the smallest observation that protects each change.
