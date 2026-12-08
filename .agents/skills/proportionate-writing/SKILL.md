---
name: proportionate-writing
description: Write or revise issues, PRs, comments, UI copy, READMEs and technical articles for a specific reader. Use when scope, jargon, unclear agency or recovery wording gets in the way of a decision.
---

# Give the reader enough to act

Start with the task. Name the person or system doing the work, the action and its consequence. Keep the evidence beside the claim it supports. Use the project’s [writing guidance](../../../AGENTS.md#write-for-the-person-using-the-result) for technical names and shared copy.

## Fit the writing to the reader

- **Interface.** Say what the visitor can do and what will happen to their work. A label such as **A person decides** identifies the owner. Explain an unfamiliar term through the decision it affects.
- **Issue.** Describe the observed problem, wanted behavior and how a reviewer can recognize success. Include the triggering conditions when reproducing the issue depends on them.
- **Pull request.** Keep the diff focused on one outcome. Give the reviewer the change and how to try it. Add recovery steps when a release, saved decision or data contract changes. Leave live status to GitHub.
- **Documentation.** Explain the product or method before the steps. Link to the detailed procedure. A code comment should explain a constraint that a future edit could accidentally remove.

## Check the meaning

Lead with the desired action. Keep a negative statement when it protects a fact, permission or boundary. Pair a restriction with an available next step. If a save response disappears, the server may already have committed the change. “The save result is uncertain. Retry the same save.” preserves that uncertainty and gives the visitor a route forward.

Read the result in its actual setting. Remove empty introductions, repeated detail and unsupported certainty. Preserve scope, actor, units and the difference between a proposed change and an observed result. Finish when the reader can make the decision or take the next step.
