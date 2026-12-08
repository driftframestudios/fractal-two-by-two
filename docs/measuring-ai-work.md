# Did the coding agent save time?

An agent drafts a cache fix in minutes. A reviewer spends the afternoon trying to reproduce the bug. To decide whether the team saved time, include the work needed to accept the patch and keep it working through the next release.

## Start with the question the study answered

In a [controlled experiment with GitHub Copilot](https://arxiv.org/abs/2302.06590), developers built a JavaScript HTTP server. The researchers reported that participants with access to Copilot completed the task 55.8% faster.

In [METR’s early 2025 study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 16 experienced developers worked on 246 issues in repositories they knew well. When allowed to use AI tools, they took 19% longer. In a [later study update](https://metr.org/blog/2026-02-24-uplift-update/), METR explained how developers opting out and several agents running at once made the newer results harder to interpret.

The teams, tools and assignments differed. For a staffing estimate, measure the kind of work your team actually expects to assign. A single implementation exercise tells you little about how long an upgrade investigation will take.

## Choose a result you can observe

[PR #75](https://github.com/driftframestudios/fractal-two-by-two/pull/75) fixed a failure that appeared when a returning browser requested an older tool. A useful task for a coding agent is to identify why a clean installation passes and get the guide working across an upgrade.

1. Give the investigator the failing browser state, the two revisions and the action that failed. Keep a copy of the old profile so another reviewer can repeat the test.
2. Agree on the result before looking at a patch. The old profile must open the new reading, show the example on the cube and return to the same reading.
3. Have a reviewer reproduce the failure on the old build and repeat the journey on the candidate. Record the browser engine, build and result. Check for a separate failure in a clean profile.
4. Record the time spent preparing the profile, directing the agent, investigating incorrect suggestions, reviewing the diff and repeating the check.

A benchmark such as [SWE-bench](https://arxiv.org/abs/2310.06770) evaluates patches against repository tasks. A team deciding whether to adopt a tool also needs to know how much effort reviewers spent finding and correcting mistakes.

## Compare like work

For a pilot, identify eligible tasks in advance. Group comparable work such as interface bugs, data migrations and documentation edits. Where practical, randomly assign AI access within each group. Record the starting conditions, tool versions and completion criteria. Keep abandoned attempts in the results and explain how you handled unfinished work. Repeating a familiar bug after seeing its fix gives the second attempt an advantage.

| Question | What to record |
| --- | --- |
| Did the team spend less time? | Sum each person’s active minutes across setup, prompting, review, correction and follow-up. Divide total effort, including failed attempts, by accepted changes when any were accepted. |
| Did a change reach users sooner? | Measure elapsed time from task start to release. Parallel agents can cut elapsed time while consuming more compute. |
| Did the change hold up? | Record failed acceptance checks, reopened issues and regressions over the same follow-up period. |
| What did it cost? | Separate paid staff time, model charges and CI use. Report shared subscription costs separately when the cost per task is unknown. |

Commit counts, lines changed and browser job duration can flag a change worth investigating. A smaller diff might reflect a removed fixture. A faster browser job might have skipped a failing route. Check the actual changes and the assertions that ran before crediting a skill or model.

## Keep product speed separate

[PR #83](https://github.com/driftframestudios/fractal-two-by-two/pull/83) changed how the Engineering guide loads. The [performance record](performance/README.md) measures how long visitors waited. The repository has evidence about page speed and the faults caught in review. Estimating engineering hours saved would require a comparable set of tasks with time records for both approaches.

[How agents collaborated](agents.md) · [Choose a workflow](agent-patterns.md) · [Glossary](glossary.md)
