# Which method fits this decision?

Open **Compare methods** on a selected square. Start with the work the team wants to improve. Offer a simple baseline, a technical alternative and the person who can judge the difference. Keep the cube in view. Let the visitor bring a proposal back to the square.

## Try it with a review queue

In **Review together**, a team checks 10,000 AI replies each month. A lead asks, “Which cases should we look at first?” Start with the oldest case approaching its deadline. A reviewer can explain the order and see which exceptions the rule misses.

If prior cases include reliable outcomes, compare that rule with a model that estimates the likelihood of missing a deadline. Ask which cases would move forward, which would wait longer and how often urgent work would be missed at the same review capacity. Evaluate on a later period using only information available at queue entry. The service lead can decide whether to try the new order.

In the full experience, **Preview a pilot** opens an editable proposal. A two-hour review by one person at $100 an hour adds about **$200 once**. Reordering the queue leaves monthly review hours unchanged. **Apply** attaches the method, owner, review question and additional work to the scenario. **Undo** restores the prior choice and its estimate together.

## Give familiar methods a place on the cube

These are authored comparisons. The first release can explain the methods and calculate the visitor’s stated assumptions locally. A measured performance claim needs results from an evaluation.

| Question | Start with | Compare when useful | Evidence to inspect |
| --- | --- | --- | --- |
| Does a known policy settle this case? | Decision table or Boolean rule | Specialist review for exceptions | A boundary case and the rule that handled it |
| Did something change during the day? | A time-of-day baseline and alert threshold | [Random Cut Forest](https://proceedings.mlr.press/v48/guha16.html) for unusual combinations in a changing stream | Collection gaps, expected peaks and alerts a person can investigate |
| Which past cases look unusual? | Rates within comparable groups | [Isolation Forest](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html) on a batch of case features | Examples from each group, including legitimate rare cases |
| Which cases might miss a deadline? | Queue rule or logistic regression | [XGBoost](https://arxiv.org/abs/1603.02754) for interactions in labeled records, or [CatBoost](https://arxiv.org/abs/1706.09516) when categories matter | Held-out results, error costs and fields that reveal the answer or act as proxies |
| How should we explain a decision? | An approved template | A source-grounded draft with human review | Missing facts, unsupported statements and time to correct them |

An unusual case merits inspection. Establishing its cause takes separate evidence. CatBoost’s ordered techniques address a specific source of target leakage. Review feature availability, identifiers and the evaluation split independently.

## Reuse the working parts

The [AI Method Shelf](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/collaboration/about-ai-method-gallery/index.html) contains four model explanations, an evidence note and a handoff. Its inline schema describes two independent selections, `activeMethod` and `activePrompt`. The comparison rows live in HTML. Build a small, typed catalog locally and generate the drawer, table and static reading from it. Use stable IDs on controls so moving a card preserves its meaning. Keep the first question in the HTML, since the gallery fills its prompt display through JavaScript.

- **Find a next step.** The [Studio catalog](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/collaboration/native-investment-studio/change-methods.mjs) supplies 43 planning practices through `listChangeMethods()` and `getChangeMethod(id)`. Start with `process-mapping`, `measurement`, `risk-review` and `practitioner-judgment-probes`. Retain the question, example, inputs, expected result, suggested session and provenance. Map optional reading routes to verified destinations such as [Practitioner Probes](https://kindlight.systems/practitioner-probes). Studio paths resolve against a different site.
- **Explain the fit.** Join a method to a decision by outcome ID, data requirements, baseline, review question and owner. Use the [change model](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/collaboration/native-investment-studio/change-models.mjs) for lens prompts. Its preferred suggestion follows source order. State the criterion for a recommendation and show what would change it. A business lens can foreground missed deadlines while an engineering lens surfaces the time split.
- **Show the handoff.** Borrow the [viewlet roles](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/context-canvas-project-surface/site-readings/ai-legible-viewlet-atlas/viewlet_manifest.json) for a labeled sequence from signal to evidence to owner. The [Studio inspector](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/collaboration/native-investment-studio/change-controller.mjs) separates reading an example from planning work. Keep a short selector and a single detail panel on phones. Preserve the question as visitors switch methods.

## Protect the decision

Follow the [proposal checks](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/tests/native-investment-studio/change-proposals.test.mjs) for a stale preview. If a colleague has revised the scenario, keep that revision and offer to refresh the comparison. Reusing a funded review keeps its existing cost. Adapt the [Studio journey](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/tests/native-investment-studio/change.browser.mjs) and [gallery reflow check](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/tests/context-canvas/about-gallery-fit.browser.mjs) into one phone walkthrough. Inspect another method, resize, return, apply the pilot and undo it. Confirm the question survives and recurring labor stays steady throughout.

For distributed adaptations, include the [Apache 2.0 license](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/LICENSE), retain applicable notices and mark changed files. Check [artifact-specific terms](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/README.md#license) before carrying over illustrations.
