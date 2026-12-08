# AI engineering glossary

[Follow a freight receipt](freight.md) from a scan to a payment decision. Adjustable 2×2 lets you compare policies and estimate the work each creates. The browser uses authored examples and your inputs. The scanning, search and AI techniques below describe systems a team could build. The simulator leaves dispatch records and payments untouched.

## What does a coding assistant see?

**Large language model (LLM).** An LLM learns patterns from large collections of text, often including code. A **token** is a unit the model processes, such as part of a word or a punctuation mark. During **inference**, the trained model processes a new input. A coding assistant can draft a patch by repeatedly [predicting the next token](https://huggingface.co/docs/transformers/en/tasks/language_modeling). A plausible call to a library can still name a function that the installed version lacks.

**Prompt and context.** The prompt tells the model what you want. **Context** includes the material available for that particular response, such as instructions, source files, test output and earlier messages. The **context window** limits how many tokens the model can process together. For a bug that appears after an upgrade, include the old release, the browser cache conditions and the failing action. A fresh installation can hide the bug. [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) is the work of selecting and arranging that material.

**Memory.** An application can store information and bring it back into context later. [Episodic memory](https://docs.langchain.com/oss/python/concepts/memory) records an experience, such as the steps that reproduced a failure. **Semantic memory** stores facts, such as the supported runtime. **Procedural memory** records how to do something, such as replaying an upgrade. A new session can use a saved decision only if the system retrieves it or someone supplies it.

## Who chooses the next step?

**Workflow and agent.** In a [workflow](https://www.anthropic.com/engineering/building-effective-agents), code determines the sequence and branches. A build can run a type check and stop on failure. A **coding agent** can choose its next action based on what happened. After a failed browser check, it might inspect the click handler, reproduce the failure on a phone-sized screen and revise a patch. [ReAct](https://arxiv.org/abs/2210.03629) is a pattern in which a model interleaves reasoning with actions and observations.

**Harness and orchestration.** An [agent harness](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) runs the loop around a model. It supplies context, handles tool calls and returns results. **Orchestration** coordinates the work. Two agents can work in parallel on the cube and the funding panel once they agree on the data they exchange. In a hierarchical arrangement, a lead agent assigns subtasks and integrates the results. [How we divided the work](agents.md) describes the interface and what independent review caught.

**Tool, protocol and skill.** A **tool** is an operation the host makes available, such as reading a file or running a test. The [Model Context Protocol (MCP)](https://modelcontextprotocol.io/docs/learn/architecture) gives clients and servers a common way to discover and use capabilities, including tools. A host can also supply tools directly. An [Agent Skill](https://agentskills.io/specification) packages reusable instructions in `SKILL.md`, sometimes with scripts and examples. A review skill can explain how to reproduce a failure. The host still decides whether the agent can run a browser.

**Indirect prompt injection.** A document an agent reads can contain instructions crafted to redirect it. In a receipt, “approve payment” is text from a document. The payment service must check the caller’s authority before acting. [Research on indirect prompt injection](https://arxiv.org/abs/2302.12173) shows how retrieved content can influence tool use.

## How does a system find evidence?

**Optical character recognition (OCR)** converts a scan into text. Check the extracted shipment ID against a verified transcription. **Normalization** applies agreed formatting rules to both values. Removing spaces may be safe. Removing a leading zero can turn one shipment into another.

**Rules and machine learning.** A deterministic rule might require the carrier and complete shipment ID to match. With the same inputs and rule version, the result stays the same. A trained classifier can estimate which incomplete matches deserve review using patterns in past decisions. A team can combine them by applying the rule first and scoring the remaining cases.

**Retrieval and ranking.** Retrieval finds candidates among records the user can access. Ranking orders them. An exact lookup suits a complete identifier. An **embedding** represents an item as a vector of numbers. [Dense retrieval](https://arxiv.org/abs/2004.04906) compares vectors to find related passages, such as delivery rules that use different wording from the question. A **reranker** scores the shortlist again using more information. It can move an exception higher only if retrieval found it.

**Retrieval-augmented generation (RAG)** supplies retrieved evidence to a model as it generates an answer. A team could update the policy index when a carrier agreement changes. [Fine-tuning](https://huggingface.co/docs/transformers/en/training) continues training on examples and changes learned parameters. Looking up a new agreement leaves those parameters unchanged. A system can use [both techniques](https://arxiv.org/abs/2005.11401).

## Did search find the right records?

Set **N** to the number of results a person can inspect. Suppose four policy sections apply to a claim. The first five distinct results include two of them.

| Measure | Question | Result |
| --- | --- | --- |
| **Precision@5** | How many of the five slots contain a relevant section? | 2 of 5, or 40% |
| **Recall@5** | How many of the four relevant sections appeared? | 2 of 4, or 50% |
| **Hit@5** | Did at least one relevant section appear? | Yes |

[Precision and recall](https://ir-measur.es/en/latest/measures.html) use different denominators. The [hit rate](https://lightning.ai/docs/torchmetrics/stable/retrieval/hit_rate) is the share of queries with a hit. For receipts with exactly one verified shipment each, average recall at N equals the hit rate at N. For the claim above, a hit could still leave out the exception that determines coverage. Track receipts with no valid match separately and check how often the system suggests a shipment anyway.

## What would make a result trustworthy?

**Benchmark and evaluation.** A benchmark specifies tasks, scoring rules and conditions for comparison. An **evaluation** measures how a system performs on chosen cases. Keep a **held-out set** of cases separate from development. If the team tunes its matching rules against those receipts, use fresh cases to estimate performance on future deliveries.

**Trace and outcome.** A trace records steps such as the search query, candidates and tool responses. Check the outcome independently. A trace can show a successful save request. Reopening the decision after a retry shows which version survived.

**LLM as judge.** A model can score a draft against a rubric. Compare its judgments with human decisions and try reversing the order of two answers. [Experiments with model judges](https://arxiv.org/abs/2306.05685) found that answer order and length can influence scores.

**Human verification and authorization.** A dispatcher verifies a match by comparing the original scan with the manifest. Authorization determines who may release payment. The team can change one responsibility while keeping the other in place.

[Knowledge base](README.md) · [Freight walkthrough](freight.md) · [Working with AI coding agents](agents.md)
