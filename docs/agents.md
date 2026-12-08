# Organize work with AI coding agents

Give each agent a decision it can make, a part of the code it can change and a result someone else can check. On Adjustable 2×2, the most useful place to divide the work was where the cube handed a decision to another tool.

## Agree on the interface before splitting the work

One agent worked on the production entry and hosting. Another connected the decision and investment tools. They agreed that the scene would send a `decision-tool` event with a tool ID and the button that opened it. The host would keep the cube mounted, load the tool and return focus when it closed.

[PR #34](https://github.com/driftframestudios/fractal-two-by-two/pull/34) established the production entry. [PR #46](https://github.com/driftframestudios/fractal-two-by-two/pull/46) connected the views. The current [registration code](../src/production/tools.tsx) gives a tool the scene element and a close function. The [session](../src/production/session.ts) owns the shared decision store. A panel can keep an unfinished edit locally.

For a similar change, put the event, payload, owner and return behavior in the issue. Assign one person or agent the shared registration file. The other agent can build a panel against the agreed interface. Integrate as soon as a reviewer can open the tool and get back to the original choice.

## Give the reviewer a way to break it

Independent review of [PR #46](https://github.com/driftframestudios/fractal-two-by-two/pull/46) found stale cost inputs after adopting a Guide example, a focus error in Showcase and a canceled drag that still turned the cube. Each problem crossed a boundary between two components that worked separately.

A useful review request for the payment example would read like this.

> Start with a rate you recognize. Apply the freight payment setup, inspect the first turn and undo the setup. Check the selected outcome and the rate. Then open the decision link in a new tab with sharing of assumptions turned off. Tell me which figures the recipient can see and where you observed them.

Give the reviewer the commit and build command. Ask for the action, expected behavior, observation and smallest reproduction. After a fix, repeat the failing sequence on the new commit. A review of an earlier commit still describes that earlier build.

## Preserve the condition that exposed the bug

| Symptom | Keep this condition | Ask the agent to demonstrate |
| --- | --- | --- |
| An old tool title appears after an upgrade | The previous browser cache | Open the new guide and return from the cube using the old profile. [PR #75](https://github.com/driftframestudios/fractal-two-by-two/pull/75) |
| The first tap disappears | A delay between the matrix appearing and navigation finishing | Keep the first reading open, then return with one Back action. [PR #76](https://github.com/driftframestudios/fractal-two-by-two/pull/76) |
| A save times out | A delayed response and the original command | Reopen the panel, retry and deliver the earlier response out of order. [PR #44](https://github.com/driftframestudios/fractal-two-by-two/pull/44) |

## Keep the decision with the human

The freight team decides when payment requires approval. The agent can trace how the policy changes staffing and produce a comparison. Review the assumptions before accepting the change. For example, a rate measured across paid hours already includes interruptions. Applying a second utilization adjustment would inflate the estimate.

Keep examples rounded. Check whether the monthly estimate would change a staffing decision. Check expiry, revision and ownership exactly because they determine whether someone can reopen or overwrite saved work.

## Leave enough context to resume

A repository skill is a reusable set of instructions for a recurring task. The [repository skills](skills.md) include examples you can try in a clone. The [maintainer runbook](maintainer-runbook.md#core-methods-and-executable-precedents) also links to specialist methods in other repositories.

- **Proportionate Writing** helps an agent keep the diff and PR description focused on one observable change. A cache fix needs the old browser state and the upgrade sequence.
- **Evidence-Bearing Test Design** asks which defect would make the check fail. A useful sharing test opens a second store and examines the figures the recipient received.
- The upstream **Agency and Action Writing** skill identifies who makes a decision. “A dispatcher verifies the shipment” gives a team a role to staff.

For the next session, link the issue, the reviewed revision, the source of the rule and the check that exposed the fault. Separate the observations you made from work someone still needs to do. A phone-sized browser run can demonstrate layout. Record a physical-device observation separately when touch behavior drives the decision.

[Repository instructions](../AGENTS.md) · [Developer guide](development.md) · [Knowledge base](README.md)
