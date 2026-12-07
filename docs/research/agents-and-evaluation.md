# How agents remember, coordinate and recover

These distinctions help a team explain a design choice and decide what evidence to collect. Use the failure signals to decide what to inspect.

## Memory · what should carry forward?

In an AI system, “memory” usually means information or behavior retained for later use. The categories borrow names from human memory to distinguish the job each record does. Working state carries the current task, such as a request awaiting approval. A memory record needs an owner, source, time, access scope and a way to correct or remove it. Storage, retrieval and permission checks are separate mechanisms.

| Type | What it holds | Example | Fit and limit | Observable signal to investigate |
| --- | --- | --- | --- | --- |
| **Episodic** | A specific event or interaction in context. | A dated record that a reviewer rejected a draft because its source was outdated. | Useful for reconstructing a prior case. Check the current policy before applying it elsewhere. | The next answer cites an old event as current guidance, or an authorized reviewer cannot trace where the record came from. |
| **Semantic** | A reusable fact or concept abstracted from sources. | An approved policy says expense reports require receipts above a stated threshold. | Useful for reference across cases. Facts change, and a retrieved statement needs a source and effective date. | The answer repeats a superseded threshold or mixes one customer's policy with another's. |
| **Procedural** | A reusable method, instruction or learned way to perform a task. | A versioned procedure for checking an invoice before requesting approval. | Useful for repeatable work. Each action needs its own authorization. | The system follows an obsolete step or attempts a write without the required approval. |

A record can participate in more than one category. For example, a source event may justify a semantic summary, and a procedure may refer to that summary. Keep the source relationship visible beside a generated summary. MIRIX is one research design that separates episodic, semantic and procedural stores. Its benchmark results apply to that design and evaluation setting. [MIRIX paper](https://arxiv.org/abs/2507.07957)

## Orchestration · who chooses the next step?

| Pattern | How it works | Example and fit | Limit and observable signal |
| --- | --- | --- | --- |
| **Routing** | Classify the request and send it to a suitable path. | Direct a refund request to the refund process and a technical issue to support. It fits when categories are distinguishable and routes have clear contracts. | Ambiguous requests may go to the wrong path. Inspect misroutes, uncertainty and whether a person can redirect or recover the work. |
| **Parallel work** | Run independent subtasks or multiple attempts at the same time, then combine results. | Review different parts of a proposal concurrently, or ask separate reviewers for perspectives. It fits work with limited dependencies and a clear way to combine results. | Parallel work adds cost and can repeat the same error. Look for conflicting outputs, missing branches, shared-source failures and time spent waiting for the slowest result. |
| **Hierarchical delegation** | A manager breaks a task down, delegates bounded work and combines the results. | A manager asks specialists to inspect different files, then integrates their findings. It fits when the work needed depends on the request. | The manager may omit a subtask or misrepresent a worker's result. Inspect delegated scope, returned evidence, unresolved disagreement and final ownership. |
| **Handoff** | A specialist takes over the next part of the interaction. | A triage agent hands an account question to a specialist with the right tools. It fits when the specialist should own the next response. | Context, authority or control may be lost during transfer. Check what state and permissions arrived, who owns the response and how the user returns or reaches a person. |

These patterns can be combined. Parallel execution is about timing and independence. A manager-worker hierarchy describes coordination and ownership. A manager can use parallel workers, and a router can hand a request to a specialist. Anthropic distinguishes routing, parallel work and orchestrator-workers. OpenAI's orchestration guidance distinguishes manager-owned specialist calls from handoffs. [Anthropic, *Building effective AI agents*](https://www.anthropic.com/engineering/building-effective-agents) · [OpenAI, *Orchestration and handoffs*](https://developers.openai.com/api/docs/guides/agents/orchestration)

## Workflow and autonomous agent · where is the control?

A **workflow** follows an application-defined sequence or graph. The program may call a model within individual steps while the surrounding system determines the route. For example, classify a support message, fetch an approved article and draft a response for a person.

An **agent** can choose subsequent actions and tool calls within its assigned task and boundaries, using results from the environment to continue. For example, investigate a failed build by choosing which logs and files to inspect, then propose a repair. Autonomy is a matter of degree. State which actions the agent can take, which require approval, what stops the run and who can recover the work. Model use, control of the next action and authorization are separate design choices. [Anthropic, *Building effective AI agents*](https://www.anthropic.com/engineering/building-effective-agents)

Investigate when a workflow silently proceeds after a failed prerequisite, a loop repeats without useful progress, a tool call exceeds its scope, or the result lacks the evidence a reviewer needs. Retain a trace, a bounded stopping condition and a human recovery route appropriate to the action.

## LLM-as-judge · what does a score establish?

An LLM judge applies a prompt or rubric to an output and returns a classification, score, explanation or comparison. It can help triage open-ended responses when a team has a defined criterion and representative examples. For instance, a judge can flag whether a support answer appears to address the customer's question. A person can inspect sampled disagreements and consequential cases.

A judge's agreement on a particular benchmark is evidence about that benchmark and setup. Use local cases to check accuracy and operational reliability. The MT-Bench work reports position, verbosity and self-enhancement biases among its limitations. [Zheng et al., *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*](https://papers.nips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html)

Investigate if reversing the candidate order changes the verdict, longer answers win despite equivalent substance, repeated evaluations disagree, or the judge accepts a citation that does not support the claim. Compare with appropriately sampled human labels, record the rubric and model version, and use deterministic checks for claims they can establish. A pass conveys the judgment under that rubric.

## Software development life cycle · what happens after the change?

The software development life cycle (SDLC) covers requirements, design, construction, testing, installation and validation, documentation, operation, maintenance and eventual retirement. Teams may revisit these activities iteratively. NIST's quality-assurance procedure describes these activities, including validation in the receiving environment. [NIST, *Procedure for Software Quality Assurance*](https://www.nist.gov/system/files/documents/2018/01/12/procedure-for-software-qa-20180101.pdf)

For example, a team defines who may approve an AI-proposed edit, designs the permission boundary, implements it, tests an authorized and an unauthorized case, stages release, watches for approval failures and maintains a rollback route. Check the deployed approval boundary with a permitted change and a rejected one.

Investigate when a requirement has no accountable owner, an automated check misses the actual integration boundary, an unreconciled dependency blocks release, or operators cannot identify and reverse the deployed revision. NIST's Secure Software Development Framework adds security practices across the life cycle, including protecting software and responding to vulnerabilities. Select practices according to the risk. [NIST, *Secure Software Development Framework*](https://csrc.nist.gov/Projects/ssdf)
