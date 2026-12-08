# Repository skills for AI coding agents

A repository skill gives a coding agent a repeatable way to handle a task, such as finding out why a cube selection disappears or checking what a colleague receives in a shared link.

## Try a skill

Open a clone of [Adjustable 2×2](https://github.com/driftframestudios/fractal-two-by-two) in Codex. The repository includes the instructions in `.agents/skills`. In the CLI or IDE extension, type `$` to choose a skill, or describe the task and let Codex match it to a skill description. [Codex explains how discovery works](https://developers.openai.com/codex/skills).

For a first exercise, give the agent this request.

> Use $evidence-bearing-test-design to check whether a freight decision link could reveal my hourly rate. Show me what a colleague sees before and after I choose to share the figures. Use the existing payment test.

Compare what the recipient sees when they open each link. With sharing off, the colleague sees the example rate. With sharing on, they see the sender’s accepted rate. Both decisions still require payment approval.

Each skill below links to its instructions. You can follow the steps yourself or give the example to an agent. The [project rules](../AGENTS.md) apply across tasks, including how to round estimates and protect a visitor’s work.

## Investigate a problem

### Find out what caused a failure

[Practitioner Probe](../.agents/skills/practitioner-probe/SKILL.md) helps you choose an observation that separates two plausible explanations. When the old **Technical lab** heading appeared after an upgrade, a fresh browser could open the Engineering guide. The earlier browser profile held the clue.

> Use $practitioner-probe to compare the scripts requested by a returning visitor and a new visitor. Preserve the old cache and tell me which request explains the difference.

### Check an engineering claim

[Evidence-Grounded Research Spike](../.agents/skills/evidence-grounded-research-spike/SKILL.md) traces a claim to its source and checks whether the same conditions apply here. A receipt with one correct shipment and a claim with several relevant policy sections call for different interpretations of a search result.

> Use $evidence-grounded-research-spike to explain when recall at N equals hit rate at N. Check the definitions against the [glossary example](glossary.md#did-search-find-the-right-records) and cite the source.

## Protect the visitor’s work

### Keep the selected square in view

[Responsive Intent Handoff](../.agents/skills/responsive-intent-handoff/SKILL.md) follows the visitor’s choice through startup, camera motion and changes in screen size. A fresh visit begins with the visitor’s tap. A shared decision arrives with a choice already made.

> Use $responsive-intent-handoff to delay navigation and tap Review together. Which reading survives startup? Repeat with a link to Audit the rule and check where Back takes me.

### Keep a policy and its costs together

[Stateful Artifact Behavior Contracts](../.agents/skills/stateful-artifact-behavior-contracts/SKILL.md) identifies what Preview, Apply, Undo and export should preserve. A team can inspect another turn without losing the ability to undo an entire setup.

> Use $stateful-artifact-behavior-contracts to apply Release payment, inspect Combine records and undo the setup. Compare the decision and the budget with the values I started with.

### Recover an interrupted save

[Async Draft Recovery](../.agents/skills/async-draft-recovery/SKILL.md) checks whether a delayed response still belongs to the active editor. A visitor can close a panel and retry the same save before the first reply arrives.

> Use $async-draft-recovery to deliver the original reply while the reopened panel is retrying. Interrupt the retry and show whether the visitor can still submit the same request.

## Choose evidence for review

### Catch the mistake that would change a decision

[Evidence-Bearing Test Design](../.agents/skills/evidence-bearing-test-design/SKILL.md) starts with a realistic mistake and an answer you can work out independently. A calculation can look plausible even if it charges twice for time away from a task.

> Use $evidence-bearing-test-design to check the [Release payment estimate](freight.md#compare-two-policies). A reviewer checks every one of the 12,000 monthly receipts at a pace of 30 checks per paid hour. Explain how the test would catch a second adjustment for breaks.

The expected monthly workload is 400 paid hours. The observed pace already includes breaks.

### Check what someone can see and operate

[Visual Contract Receipt Design](../.agents/skills/visual-contract-receipt-design/SKILL.md) helps you decide when to inspect a screenshot, measure the layout or try an interaction. A screenshot can show the first columns of a wide table. A keyboard check tells you whether a reader can reach the rest.

> Use $visual-contract-receipt-design to check the [performance table](performance/README.md) at phone width in WebKit. Reach the table by keyboard, reveal the budget column and return to the first column.

## Explain and deliver a change

### Write for the person who acts next

[Proportionate Writing](../.agents/skills/proportionate-writing/SKILL.md) matches the explanation to the reader’s task. A visitor needs a safe next action. A reviewer also needs the sequence that produced the failure.

> Use $proportionate-writing to explain an interrupted save in the panel and in the PR. Preserve the possibility that the server already saved the change.

### Prepare the right release

[Adjustable Release](../.agents/skills/adjustable-release/SKILL.md) separates the [GitHub Pages publication](publishing.md) from the [GoDaddy application upload](hosted-sandbox.md). Each has its own source revision, checks and rollback procedure. The person responsible for release decides when to publish.

> Use $adjustable-release to prepare a preview of a glossary correction. Show which files belong on the docs branch and how to verify the live definition after publication. Stop at the preview.

[Skill sources and licenses](../.agents/skills/README.md) · [Working with agents](agents.md) · [Maintainer runbook](maintainer-runbook.md)
