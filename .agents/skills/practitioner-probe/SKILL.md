---
name: practitioner-probe
description: Investigate an ambiguous bug or design concern by choosing an observation that separates competing explanations. Use when the next change depends on the cause.
---

# Find the observation that changes the next step

Start with a symptom in the visitor’s words. Preserve the conditions under which it appeared, including a returning browser, unfinished draft or slow request. If the failing code and expected behavior are already clear, go directly to the repair.

1. Identify who is affected and what they should be able to do next. Trace the route from their action to the code that accepts or displays the result.
2. Name plausible causes and predict a different observation for each. Look for the cheapest reversible check that could rule one out.
3. Keep the input stable, change one condition and inspect the result at the relevant boundary. Keep private decisions and credentials out of the reproduction.
4. Stop when the finding changes or confirms the next action. Record the observation and the source to change. When the evidence is mixed, name the remaining uncertainty and the next discriminating check.

## Example

A returning visitor sees **Technical lab** when opening **Engineering guide**. Preserve that browser profile. Compare the revision and loader named in the opening HTML with the actual script and failed asset requests. Open the same URL in a clean profile.

If both profiles request a missing current asset, inspect the package. If only the old profile requests retired files, inspect the loader address and cache policy in the [Vite build](../../../vite.config.ts). A hostname can have a different cache history. Verify the fix by reopening the guide with the old cache intact.

The [hosting notes](../../../docs/hosted-sandbox.md#when-a-tool-opens-on-only-one-hostname) describe the original failure. For an unresolved question about a published specification or study, use [the research workflow](../evidence-grounded-research-spike/SKILL.md).
