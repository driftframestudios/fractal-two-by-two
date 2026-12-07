# Reading the decision axes

**Which two conditions make this a sensible choice?** Look along the bottom and the left edge of the face. On compact screens the two buttons below it give the direction and both endpoints. The detail repeats the conditions for the square under inspection. **Read the matrix** gives the same reading with row and column headers. The surface area of a projected square says nothing about price or risk.

## AI use cases

**Determinism** asks how fully a procedure specifies the result. A rule such as “apply the published fee schedule” can give a determinate answer. Two sound drafts of a customer explanation can differ. The High and Low bands describe the task. Mathematical determinism means the same inputs and conditions produce the same result. A model setting alone cannot establish that property for a deployed service.

**Verification effort** asks how much work it takes to check an answer. Checking a draft against a short source can be quick even though several answers make sense. Auditing a repeatable calculation across many records can take substantial work. Effort, error likelihood and the consequences of an error can each change independently.

| Verification effort ↓ | Determinism · High | Determinism · Low |
| --- | --- | --- |
| High | **Audit the rule**. Preserve the inputs and intermediate decisions for a reviewer. | **A person decides**. AI can organize the evidence while the decision owner weighs the tradeoffs. |
| Low | **Use rules**. Apply a known procedure and route exceptions to a person. | **Review together**. AI drafts, a person checks the details. Explore model strategy next. |

Reverse the rows. **Review together** moves from bottom right to top right. Now choose **Swap axes**. It moves to bottom left. It still means low verification effort and low determinism. Its $50,000 monthly review example and route to the model face stay together. On a call, a colleague can confirm the same conditions in the table.

## A vocabulary for all nine decisions

The engineering labels are the names on the edges. The questions give an everyday business reading. These are initial comparison bands. Record the workload, units and thresholds when an actual scenario provides them. Read the first endpoint on X at the left and the first on Y at the top.

| Decision area | Columns from left to right | Rows from top to bottom | What a team needs to know |
| --- | --- | --- | --- |
| AI use cases | Determinism · High → Low | Verification effort · High → Low | How much of the answer follows a rule? How hard is it to check? |
| Model strategy and cost | Daily request volume · Low → High | Latency sensitivity · Live → Batch | How many requests arrive? Which ones can wait? |
| Data and context | Source state · Stable → Live | Synthesis depth · Multiple → Single | Must the answer reflect the latest change? How many steps connect the sources? |
| Retrieval and grounding | Metadata scope · Filtered → Broad | Retrieval priority · Precision → Recall | Is there a useful category filter? Would a missed source or an irrelevant result do more harm? |
| Access and approvals | Action authority · Read → Change | Recovery effort · High → Low | What can the system do? What would it take to recover from an error? |
| Evaluation and monitoring | Error tolerance · Some → Strict | Feedback window · At release → Offline | Which failures would stop a release? When do we need the result of a check? |
| Performance and scale | Calls per task · Few → Many | Query overlap · Repeated → Distinct | How much work can one request trigger? Can several requests safely share the work? |
| Data governance and isolation | Access scope · Shared → Per record | Source trust · Unverified → Reviewed | Who can read each record? How has incoming material been checked? |
| Software delivery and change control | Change coupling · Separate → Linked | First review · Person → Checks | What can ship on its own? Which evidence reaches the reviewer first? |

### Engineering distinctions

- **Time and volume.** Define a latency objective for an operation, workload and percentile. A live response target belongs to that example. A cache key needs scope, freshness and matching request semantics. [Singleflight](https://pkg.go.dev/golang.org/x/sync/singleflight) joins concurrent duplicate work. Reuse of stored results has a separate lifetime.
- **Sources.** A single-hop lookup can read live state. A multi-hop synthesis can use stable documents. Precision is the fraction of retrieved items that are relevant. Recall is the fraction of relevant items retrieved. Measure response time separately. Both broad and filtered search start within an authorized set.
- **Identity and recovery.** For a write, describe reversibility, any compensating action and who may approve it. A read can expose sensitive material with lasting consequences. Recovery effort lets both operations occupy meaningful rows. Enforce access on the data path. [Token exchange](https://www.rfc-editor.org/rfc/rfc8693.html) and a person's approval of a particular action each need their own evidence.
- **Quality and delivery.** A strict release check can block a known failure. Sampled evaluation still leaves uncertainty about unseen cases. A fast gate can run alongside deeper replay. Review order, available reviewer hours, release coupling and change size are separate observations. Pick a change boundary a team can reason about and reverse.
- **Navigation.** **Review together** leads to Model strategy and cost. **Pay per call** can lead to the data question. **Group batches** can lead to a software release question. These are related decisions. The dedicated child paths begin at **Look up sources**, **Limit data access** and **Stage a release**. Preserve the exact incoming edge on a return journey. Direct entry leaves earlier parent choices intact.

## Replacing a constraint

On the first face, **Compare by** offers authored alternatives. **Daily request volume** describes incoming work per day. **Error blast radius** describes how far an error could spread. An incident affecting a single editable draft has a different reach from an error copied into many customer records.

| Columns and rows | High row, left then right | Low row, left then right |
| --- | --- | --- |
| Determinism × Verification effort | Audit the rule · A person decides | Use rules · Review together |
| Daily request volume × Verification effort | Ask an expert · Route exceptions | Check each draft · Check at scale |
| Determinism × Error blast radius | Trace each step · Ask for approval | Run the rule · Offer a draft |
| Daily request volume × Error blast radius | Review each case · Limit rollout | Try a draft · Watch a sample |

Volume starts at Low. Determinism starts at High. Always show the endpoint words. A newly opened comparison invites a choice. Returning restores the choice and order for that pair. The labor calculator keeps explicit inputs. A new recommendation changes a price only when a named assumption changes.

Other useful comparisons include **Context and state depth** (Shallow → Deep) with error blast radius for action scope, latency sensitivity for a multi-source answer, or daily volume for repeated context. Short-lived, stateless context and a continuing session can require different controls. Define the session boundary and retention separately from the number of sources. A useful alternative in delivery is **Review capacity**, in available hours per period. A new pair enters the chooser once its intersections, evidence, destinations and cost effects have been authored.

## Implementation boundary

[Catalog and copy](../study/copy.mjs) own the endpoint IDs, wording and outcomes. The [projection](../study/matrix.mjs) resolves the ordered dimensions once per view. The two bits of information that identify an intersection are the endpoint IDs qualified by their dimensions. A transpose exchanges dimensions and their current orders. A reversal changes one order. A replacement changes the pair ID and the supported mapping. Orbit changes the camera or the area being inspected. Each action has a separate command in the product.

Derive the visible axes, DOM reading order, selected description, table headers, rule and report from that mapping. Keep the accepted outcome ID independent of the tile's color, row, column and wording. Validate imported catalog edges, identities and endpoint combinations before rendering. Reject an unsupported pair with the last valid pair available. Carry the same qualified endpoints into a versioned link. The [cube interaction plan](cube-experience.md) and [UX review](research/interaction-review.md) describe the controls and their evidence.
