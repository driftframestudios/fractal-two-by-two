# Engineering guide research

The guide answers a practical question for each decision. What would the team need to build and how would they check it? A visitor can stay on one technical topic while changing the work under discussion. The [scenario catalog](../../study/engineering/) supplies an implementation plan, a decision owner and links for further investigation. A benchmark reading describes a comparison the team could run. It carries no score.

## How the writing shapes the interaction

[Diátaxis on reference material](https://diataxis.fr/reference/) favors a predictable structure for looking up technical facts. [Google’s audience guidance](https://developers.google.com/tech-writing/one/audience) starts with what readers already know and what they need to do. We give a team a recognizable question first, then three concrete requirements and example tools. **Technical details** holds the method, assumptions and failure cases. **From the cube** preserves the visitor’s starting activity even when they change industries.

[Google’s Rules of ML](https://developers.google.com/machine-learning/guides/rules-of-ml) makes the case for a working baseline. [Anthropic’s engineering account](https://www.anthropic.com/research/building-effective-agents) separates fixed workflows from systems that choose their next action. The guide uses rules for contractual calculations, supervised learning for a ranked review queue, OCR for capture and optional language models for work such as a cited explanation. A team decides whether added complexity earns its cost.

## What each example borrows

These are proposed workflows. Each source supports a specific mechanism or distinction. The local owner sets the terms, thresholds, authority and release criteria.

| Decision | Primary evidence and application |
| --- | --- |
| Check custody fees | A [filed investment trust agreement](https://www.sec.gov/Archives/edgar/data/1414039/000091047207000549/bnycustodyagreementrderm.htm) illustrates tiered safekeeping charges. The [New Jersey pension system’s fee request](https://www.nj.gov/pfrs/documents/pdf/PFRSNJRFPforGlobalCustodialServiceswAttachmentsAthruD.pdf#page=87) distinguishes flat charges from unit costs. Each fund supplies its own signed schedules, amendments and valuation rules. |
| Prioritize open claims | [De Felice and Moriconi](https://www.mdpi.com/2227-9091/7/4/102) study individual claim development with trees. The next-quarter target is a design choice for this guide. [Feast point-in-time joins](https://docs.feast.dev/getting-started/concepts/point-in-time-joins) explain why creation time matters when corrections arrive late. Aggregate payments and choose the applicable reserve before joining histories. |
| Read delivery receipts | [Amazon Textract](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-analyzing.html) returns text, form relationships and geometry. [Tesseract](https://github.com/tesseract-ocr/tesseract) offers a baseline. Check the extracted field separately from the resulting shipment link. |
| Find a policy | [Elastic ranking evaluation](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-rank-eval) uses queries with relevance judgments. [Reciprocal rank fusion](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion) combines ranked lists. Access, date applicability and support for a claim require separate checks. |
| Review a code change | [SWE-bench](https://github.com/SWE-bench/SWE-bench) demonstrates patch evaluation. [Meta’s predictive test selection](https://engineering.fb.com/2018/11/21/developer-tools/predictive-test-selection/) motivates ranking regression tests for earlier feedback. An independent acceptance check still owns the reported defect. |
| Inspect possible defects | [PatchCore](https://github.com/amazon-science/patchcore-inspection) compares image features with a reference bank. [MVTec AD](https://www.mvtec.com/research-teaching/datasets/mvtec-ad) is a noncommercial benchmark. Evaluate the line with independently inspected lots, all camera views grouped by physical part. The separate SECOM reading explains rate and workload. |
| Route a request | [Amazon Connect routing profiles](https://docs.aws.amazon.com/connect/latest/adminguide/concepts-routing.html) connect queues, channels and agents. Measure routing quality, missed escalations and unsupported summary claims separately. |
| Compare bids | The US federal rules for [amendments](https://www.acquisition.gov/far/15.206) and [proposal evaluation](https://www.acquisition.gov/far/15.305) illustrate one purchasing context. The applicable solicitation and procurement authority govern the actual comparison. |
| Diagnose an incident | [Google’s SRE book](https://sre.google/sre-book/managing-incidents/) assigns response roles. [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/) links operations within a request. Verify the running revision and recovery of user-facing service separately. |

## Where a metric changes meaning

For a positive cutoff N, [NIST precision](https://github.com/usnistgov/trec_eval/blob/main/m_P.c) treats missing positions as misses. [Elasticsearch PrecisionAtK](https://github.com/elastic/elasticsearch/blob/main/modules/rank-eval/src/main/java/org/elasticsearch/index/rankeval/PrecisionAtK.java) divides by hits included by its scorer. A short list can give different results. The guide uses fixed N and asks the team to record treatment of unjudged items.

[NIST recall](https://github.com/usnistgov/trec_eval/blob/main/m_recall.c) divides by known relevant items for that query. A valid evaluation needs labels beyond the first page. The guide handles empty reference sets separately. For one known shipment per receipt, average recall at N equals the fraction of receipts with a hit in those slots. That identity changes as soon as several distinct documents can be required.

For an agent benchmark, [Inspect AI](https://inspect.aisi.org.uk/tasks.html) supplies a useful dataset, solver and scorer model. [Anthropic’s evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) separates the final state from an agent’s report. [Zheng and colleagues](https://papers.nips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html) identify judge biases. Check deterministic results directly and compare judgment calls with qualified human review.

## Source and release checks

[Related work](../../study/engineering/paths.mjs) pairs each scenario with one public Practitioner Registry entry, one pinned skill and one repository example. Each link describes a specific practice to inspect. The [technical sources](../../study/field-sources.mjs) travel with the topic. Check public destinations without account access and read the target’s scope before revising a link. The SEC filing was readable in the research browser. Its server declined an automated link check, so the guide links directly to the pension system’s public fee request.

The [route check](../../src/field/field.test.mjs) distinguishes a coverage question from precision and preserves the accepted decision across a change of scenario. The [browser journey](../../tests/view-browser.mjs) follows a cube activity into a second tab, changes topic and scenario, reloads and returns to the original choice. The [briefing check](../../src/investment/model.test.mjs) exercises a later change after a plan has been frozen. The plan stays a proposal, with its original sources and paid-hour comparison.
