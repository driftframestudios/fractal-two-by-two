# Learning and developer documentation

The [technical field guide](technical-field-guide.md) connects each control to the decision behind it. The [static learning page](../study/learn.html) includes the same method readings as the interactive inspector.

The opening HTML lets visitors choose a square, read the reasoning and compare the alternatives at `learn.html`. The matrix and learning page work with scripts disabled. The cube keeps the same product heading and opens on the visitor’s choice. An incoming shared decision or named view takes priority. If a module fails to load, the matrix stays usable and **Try the 3D view again** carries the choice through a reload in the same tab. The Guide opens the learning page separately so the visitor can resume the decision.

For the production build, keep `/learn.html` as the stable entry. Link to additional HTML pages for model contracts, responsive controls, technology, hosting and verification as those features ship. Verify direct requests, titles, landmarks and link focus at the receiving base path.

## Engineering guide

The [Engineering guide](technical-field-guide.md) lists implementation requirements and checks across nine work settings. The [learning page](../study/learn.html#field-tools) provides the same scenario and topic readings with native disclosures. Direct links reach the chosen entry with scripts disabled. The [research notes](research/field-tools.md) explain which sources support each distinction.

## Guide sequence

The [Guide](research/guide.md) lets visitors compare decision areas, inspect a software change and estimate the workload of reviewing a draft. Choosing a question opens it for manual exploration. **Watch walkthrough** advances through the working cube after each view settles. The playhead, Back and Next reach the same steps. Reduced motion opens the step-by-step route.

A turn or edit gives the visitor control. **Show this step** returns to the demonstration. **Return to my setup** restores the visitor’s earlier selection, nested example and unfinished rates. The sample lives in memory for the walkthrough. A future **Use this scenario** command can transfer it as a draft with a separate way back.

## Shared language and credit

Edit the [questions and step captions](../study/guide-words.mjs) together. The [English catalog](../study/copy.mjs) owns the shared actions, decision prompts, messages and estimates. Keep a stable key for each meaning. Compose whole sentences from named values and units so an editor can change word order or replace a technical example in one place. Render plain text through the DOM or escaped static HTML. A new locale can supply its own messages and number formats. Give long labels a readable fallback and preserve their full accessible names.

The [site record](../study/identity.mjs) supplies the studio name, creator, collaboration and copyright. The Workspace and learning page each carry that credit in their footer. The Workspace footer also links to the learning page, including when scripts are off.

Read the [decision axes](decision-axes.md) for worked examples. See [type and writing](research/typography.md) for readable headings, role-based type and comparison examples.

## Terms and implementation

| Term | Meaning here |
| --- | --- |
| Decision area | A recognizable topic, such as Model strategy and cost |
| Decision depth | The visitor's position in the path from a parent outcome to a child decision |
| Determinism and verification effort | How fully a procedure specifies the answer and how much work a person needs to check it |
| Axis reversal and transpose | Reverse one list of endpoints or exchange the dimensions with their endpoint order intact |
| Error blast radius | How far one error could spread across people, records or services |
| Precision and recall | The share of returned items that are relevant and the share of all relevant items that were returned |
| Constraint, endpoint, outcome | A dimension, one of its alternative values, and the decision at an intersection |
| Cubie, face, slice | A component cube, one 2×2 surface, and four cubies that move together during a quarter turn |
| Axonometric and isometric | Parallel projection of three spatial axes. Isometric projection is the equal-foreshortening case. An isometric view of a cube face shows a rhombus. Other parallel views can show a general parallelogram. |
| Persona and lens | Audience-specific language and detail, and the emphasis or questions applied to shared evidence |
| Preset and proposal | A complete versioned example, and an explicit set of draft changes against a base scenario |
| Decision brief and evidence standing | Shared engineering and business readings, with examples, models, claims and observations identified by kind |
| Rule and interpretation | A typed predicate expression and its evaluated match, ambiguity or open condition |
| TCO, loaded rate and throughput | Total cost of ownership, labor cost per scoped hour including chosen overhead, and completed tasks per matching hour |
| Cache hit, review fraction and utilization | A reusable answer within its scope, the share of eligible requests reviewed, and the share of paid time available for productive work |
| React, TypeScript, Vite and Web Animations | Interface components, typed contracts, packaging and browser-driven transitions |
| CSS Grid, SVG, CSS 3D and WebGL | Layout, vector projection, transformed DOM depth, and a candidate GPU rendering route |
| Pointer Events and reduced motion | Shared pointer input for mouse, pen, and touch, plus an immediate presentation path when chosen |
| GraphQL Yoga, persisted operation and mysql2 | Server endpoint runtime, an admitted named query or command, and the server's MySQL driver |
| MySQL/InnoDB, revision and idempotency | Transactional workspace storage, a version of accepted data, and a repeat command returning the same accepted result |
| Guide and scenario summary | Optional instruction in the product and the compact accepted-state table |
| Retrieval/grounding, RAG and reranking | Finding context, connecting a response to supporting material, using retrieved context during generation, and reordering results |
| Access scope, approval and tenant isolation | The resources an actor may access, a named authority's decision on a proposal, and separation between customer or organizational data boundaries |
| Throughput, latency and evaluation | Completed work per unit of time, elapsed response time, and a check against explicit criteria |
| Workspace and [Showcase](research/showcase.md) | Explore the decision in Workspace. In Showcase the cube or flat square stands alone above the controls. Select a block to discuss its reading. |
| Snapshot and briefing | A PNG captures one view. A briefing records the assumptions and evidence behind an accepted scenario. |
| HUD, yaw and pitch | On-screen controls, the angle turned left or right, and the angle tilted up or down |
| Composite and visitor | Groups and conditions in a rule tree, and operations that read each kind of node |
| LLMOps | The work of deploying, evaluating, monitoring and updating applications that use large language models |
| Paid and productive hour | An hour on the payroll, and an hour spent directly on the task |
| Fixture, browser journey and hosted observation | Controlled example, exercised browser behavior, and evidence from the receiving deployment |

Every material technology or specialized term gets a direct explanation where it first affects a choice, an ordinary-language glossary entry, and versioned provider or standards material where behavior depends on it. Keep illustrative figures, dated external claims, tested behavior and future proposals identifiable. The [learning links map](research/registry-and-language.md) owns the public Registry destinations and the label review.
