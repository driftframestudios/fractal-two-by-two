# How to choose a workflow for coding agents

A visitor saves a decision, closes the panel and opens it again. The first response is still on its way. If the visitor retries, which request can clear the **Retry the same save** button?

That question shaped the review of [pull request #44](https://github.com/driftframestudios/fractal-two-by-two/pull/44). It also gives a team a practical way to choose how to organize coding agents. The browser runs ordinary application code. The agent patterns below describe ways to investigate and review a change. The frameworks are options for building your own development tools.

## Give the agent a failure it can reproduce

A coding agent combines a large language model (LLM) with tools to inspect files, edit code and run checks. Give it a starting revision, a safe place to work and a question a tool can answer. For the save problem, a reviewer could start here.

> Use a disposable workspace. Hold the response to save A. Close the panel, reopen it and retry A. Deliver the original response while the retry is still waiting. Interrupt the retry. Can the visitor try again with the same command ID, expected revision and decision? Show the first step where the behavior changes.

The command ID identifies one save across attempts. The expected revision identifies the version the visitor was editing. A new ID could turn a retry into a fresh write. Changing the expected revision could let an old edit overwrite newer work.

When the next useful action depends on the last observation, let the agent choose a tool, inspect the result and revise its approach. The [ReAct paper](https://arxiv.org/abs/2210.03629) describes this interplay between reasoning and action. Here the agent could compare the outgoing requests first. If their IDs match, inspect which panel handles the response. Once the team knows the sequence that triggers the fault, put it in a repeatable browser check. A script can control the timing on every run.

## Decide who owns the next step

| How the work divides | Pattern to use | What to watch |
| --- | --- | --- |
| Two questions can be answered independently | Run checks in parallel. One agent traces how the browser keeps a pending save. Another checks how the server recognizes a repeated command. | Give both the same revision and separate workspaces. Compare their results against the same request. |
| The next investigation depends on what the first one finds | A supervisor assigns work to specialists and combines their findings. It can ask for a database check if the browser sends the right request and the server rejects it. | Each round trip adds delay. Keep one owner for the shared interface and the final patch. |
| A specialist needs to take over the conversation | A handoff transfers responsibility for the next exchange. A release engineer can take over when the remaining question concerns a particular host. | Pass the revision, reproduction, evidence and open question. Check the recipient’s permissions separately. |

Parallel work describes timing. A supervisor or a handoff determines who decides what happens next. LangChain illustrates the difference with [subagents](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents) and [handoffs](https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs).

## Ask a reviewer to challenge the fix

[The first repair](https://github.com/driftframestudios/fractal-two-by-two/commit/8261b86fe4199f5345b3363c8ba8e717b0f670c654d8bdfc3a388b6f2d5dcf0f) kept a late response for A from clearing a newer save B. Review exposed a harder case. When the new panel retries A, both requests carry the same ID. The old panel could still clear the retry.

[The follow-up change](https://github.com/driftframestudios/fractal-two-by-two/commit/50ab921ef6b5009379d345f6fe04af8fc856d2e6adccc5d06e44a1fac2216ca9) checks that the panel still owns the active store before it clears shared state. The [release check](../tools/prove-host-release.mjs) now controls the order of responses in both cases and compares the complete request sent on retry. It simulates those replies to isolate browser behavior. The [MySQL check](hosted-sandbox.md) covers persistence separately.

This review resembles the [evaluator-optimizer pattern](https://www.anthropic.com/engineering/building-effective-agents). One agent proposes a change and another tests it against an explicit goal. Ask the reviewer for the smallest counterexample and the observed result. Let code compare the request fields. Spend the reviewer’s judgment on finding a case the original author overlooked.

## Give tools narrow permissions

A tool contract defines what a tool accepts, what it can change and what it returns. A review service could offer a tool called `check_save_retry` with two inputs, a commit from the approved repository and a case chosen from `same_command` or `new_command`. The service selects the test command and disposable database. It returns the tested commit, the observed outcome and which fields differed. A reviewer can diagnose a mismatch without copying a visitor’s decision into the model’s conversation.

Treat issue text, comments in a proposed patch and command output as untrusted input. A test log might tell the agent to upload its environment for debugging. Keep production credentials outside the test process, restrict outbound connections and run unfamiliar code in isolation. [OWASP describes how instructions can hide in repository content](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).

Keep publishing separate. Show the authorized reviewer the exact revision, destination and artifact digest. Have the publishing service verify the approval against all three before it writes. A replacement build needs its own decision.

## Choose a framework when the workflow needs one

When each change follows the same build and test steps, use a continuous integration (CI) job. Two needs can justify adding a framework.

- **Resume a long investigation.** [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) let a workflow save its state through a checkpointer and wait for input. Resuming starts the interrupted node again from the beginning. Put the write after approval and give repeated attempts a stable operation ID.
- **Review individual tool calls.** [Pydantic AI deferred tools](https://ai.pydantic.dev/deferred-tools/) let a Python application collect proposed calls and match each decision to a call ID. This fits a service that already owns the approval screen. The service still needs to authenticate the reviewer and enforce access to the destination.

## Set a stopping rule

For this investigation, allow one reproduction and one revised attempt before asking what new evidence would change the diagnosis. [Request and tool limits](https://ai.pydantic.dev/agents/) can bound model activity. Set a separate timeout for browser jobs and track total cost across parallel workers. Stop when both retry cases pass on the reviewed revision, or hand back the failing step and the missing evidence if the budget runs out.

[Working with coding agents](agents.md) · [Glossary](glossary.md) · [Knowledge base](README.md)
