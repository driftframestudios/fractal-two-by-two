# Decision brief and scenario presets

## Bridge business and engineering

Show the two readings together on the selected outcome. **Business leadership** sees the operating consequence, credible exposure range, investment choices, responsible owner and decision. **AI engineering** sees the observed system state, denominator, measurement window, dependencies, mechanisms, recovery and the evidence needed to validate the change. Both read one structured brief with a stable identity. Both readings keep the same values, assumptions and decision owner.

A brief identifies what someone observed, when and where they observed it, how it could affect the business and what remains uncertain. Show the assumptions, baseline, alternatives, owner and condition for revisiting the decision. Carry the distinction between an observation and an estimate into the cube, table, presentation and export.

### Worked scenario · Production patch coverage

**AI engineering reading.** Coverage of in-scope production hosts needs review. Record which hosts count, how coverage was measured, the patch window, the exception owner, and the dependencies that delay rollout. Compare an automated patching program with named manual owners, a tighter maintenance window, and a staged rollout with a recovery checkpoint.

**Business leadership reading.** Illustrative interruption costs are USD 50,000 per outage day. An intervention priced at USD 100,000 per year breaks even at two avoided outage days per year under the stated model. A modeled range of one to three avoided days implies USD 50,000–150,000 in gross avoided loss and a net annual effect between a USD 50,000 cost and a USD 50,000 benefit. Patch coverage gives a control observation. Estimating avoided days requires separate incident or scenario evidence, including the exposure and causal assumptions. The decision is whether to measure and pilot, adopt a process change, or fund the program. The example uses a gross loss rate and incremental program cost on one annual horizon.

Two additional fixture candidates test the bridge. A change in retrieval freshness can create rework hours and a service delay. A slower release gate can increase review effort while adding evidence for a consequential change. The brief should show what a measured signal supports, how it affects operations, and what observation would qualify each option.

## Presets and interpretive lenses

An **example** opens a complete versioned scenario. A **proposal** carries a minimal operation set against the accepted scenario, with an exact base revision and a difference preview. Put labels such as **Compare staged patching** and **Try a lower-cost model** near the chosen decision. After a visitor opens a preset, the cube assembles into the proposed configuration while a short summary names changed constraints, affected choices and cost assumptions. **Apply** commits one accepted revision with Undo. **Cancel** returns to the accepted arrangement. During an interrupted preview, the pending proposal stays revisable and the accepted scenario stays available. A new base revision requires reevaluation. The visual sequence illustrates the change, and the typed proposal supplies its actual operations.

A persona determines language and detail. A **lens** determines the questions foregrounded across both personas, for example Service reliability, Financial exposure, Evidence and controls, or People and adoption. Store lens identity and version. Lens switching changes order, emphasis and prompts. It preserves accepted constraints, factual readings and cost. An optional **Use suggested emphasis** action can apply a lens's adjustable attention settings as an explicit draft. Priority weights describe visitor priorities. Any future ranking names its method and assumptions before it influences an option ordering.

Adapt the Change chapter's versioned framework and lens, relative attention, editable fields, draft/Apply/Cancel, and baseline comparison. For a proposed intervention, track the affected people and process, accountable owner, support, readiness, checkpoint and outcome measure. Distinguish planned support, observed readiness, and accepted work. A funding or staffing change enters the investment account through an explicit accepted work item with time, rate and funding treatment. Keep the first change example bounded to one intervention and two alternatives.

## Scenario summary and presentations

The Scenario summary is a native table assembled from a frozen accepted snapshot. Start with a compact **Setting / Current value / Baseline or evidence** reading. Show the active path, axes and order, selected outcome, rule status, persona and lens, accepted preset or proposal, bridge observation and owner, material assumptions and units, operating cost and review time, and initiative options when present. A collapsed detail section and JSON export carry the deeper values. Keep a draft preview visibly labeled and available separately from the accepted table. Reuse the Investment reading's right-aligned tabular numerals, row rhythm, quiet rules, compact comparison and explicit **Known total** standing from the investment and report source. Use native caption and header semantics and reflow long values on phones.

Generate **Briefing**, **Evidence review**, and **Report** from one immutable brief and scenario revision. The reader can change format while retaining section identity. Use the existing presentation pattern for the format registry, section projection, keyboard return, responsive paint and evidence blocks. A handoff can link a curated, shareable scenario or export a visitor-selected copy. The report inherits the same amount, units, standing and owner as the table and cube.

## Human-work calculator

Place **Human work** inside the cost drawer. Ask for loaded hourly cost and either completed tasks per productive hour or average productive minutes per task. Show the alternate unit as a derived value and let visitors choose which unit to edit. Define the task, unit of time, and whether the input came from an observed sample or an estimate. An optional paid-time utilization input converts active-task throughput to effective throughput per paid hour. When visitors enter throughput measured directly per paid hour, it already includes that utilization.

### What a change in pace costs

With 100,000 incoming requests a month and a 10% review sample, a person checks 10,000 AI-drafted replies before sending them, including replies served from cache. The loaded rate is $100 per paid hour.

| Work pace | Replies checked per paid hour | About this much per reply checked | Paid hours each month | Monthly reply checking cost |
| --- | ---: | ---: | ---: | ---: |
| 20 replies checked per paid hour | 20 | $5 | 500 | $50,000 |
| 20 per productive hour, with 80% of paid time spent reviewing | 16 | $6 | 625 | $62,500 |

Divide the hourly rate by the effective reply checking pace for a unit estimate. For the monthly amount, divide the number of replies checked by effective pace and multiply the resulting hours by the rate. The team needs about 125 more hours in the second case. The first case allocates about $500 per 1,000 incoming requests. The difference between a reviewed task and an incoming request matters when only some requests need review.

### Rounding and open inputs

Use whole dollars, hours, tasks and percentages in visible comparisons, including the table, presentation, Guide and exported reading. Round each result from its own inputs. Multiplying a displayed $6 by demand would lose $2,500 in the second case. For small nonzero amounts, use a named batch such as 1,000 requests, a shorter time unit or “under $1”. Keep the original assumptions for re-editing. Show a shared **Estimate** label where it clarifies the reading.

Unknown rate leaves cost open while hours remain useful. Positive demand with zero throughput needs capacity. With zero demand, required hours are zero. An entered zero rate means the modeled charge is zero. Reject invalid values beside the editable field and keep the previous comparison available.

### Funding and reuse

Separate work required from work already funded. If 500 hours are funded and the estimate rises to 625, show the 125-hour gap. At the same rate that gap represents about $12,500 in additional monthly capacity. A team may cover it by changing the process, reallocating time or buying additional capacity. The total value of assigned work and new cash spending answer different questions.

For a second review or rework pass, price only the tasks routed through it. Add the stage costs before deriving a blended rate. Compare a baseline, pilot and rollout over the same period. Show one-time training, recurring service cost, funded time and a reserve separately. A financing view shows payment timing and the cost of borrowing alongside the underlying initiative. Include a measure such as payback when the team has a defined benefit and horizon.

Adapt the Studio's pricing, staffing, proposal and snapshot helpers where the units match. A small adapter translates paid versus productive time, review share and hours into the same estimate for a dial, typed field or stepper. The [reuse route](maintainer-runbook.md#studio-reuse-route) identifies the owners.
