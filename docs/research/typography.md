# Type for the decision cube

Use **Bricolage Grotesque** for the cube, controls and estimates. Its slightly compressed forms give a long choice room to breathe. Use **Newsreader** for sustained reading in the Guide, brief and learning pages. Its softer texture marks a change of pace when a visitor moves from choosing to understanding. A short label, a clear amount and its unit should hold together when someone shares the screen.

[Mathieu Triay’s Bricolage Grotesque](https://github.com/ateliertriay/bricolage) has weight, width and optical size axes. Its smaller optical sizes take a quieter form. [Production Type’s Newsreader](https://github.com/productiontype/Newsreader) was drawn for extended reading on screen. These are new choices for the cube. The [Industrial Ink](https://kindlight.systems/visual-fidelity-contracts/industrial-ink-visual-fidelity-contract) and [Soft Color Blocking](https://kindlight.systems/visual-fidelity-contracts/soft-color-blocking-visual-fidelity-contract) specimens use system fonts. Their Bringhurst-inspired hierarchy comes from proportion, position, white space and genuine weights.

## What makes an interface feel generic

The risk is repetition across unrelated tasks. An uppercase category over every heading, a row of interchangeable panels and a claim about “insights” can make the page harder to recognize. Give the cube the stage. The area identifies the subject, the question gives the visitor something to decide and the explanation says what a person would do. Remove a repeated heading when it adds nothing to that sequence.

- In a controlled set of prompts, [HumanSignal’s October 2026 experiment](https://humansignal.com/blog/ai-has-a-house-style-we-measured-it-across-10-labs/) found repeated font choices, shadows and gradients. Color convergence varied by brief. The July 2026 [Design Theater preprint](https://arxiv.org/abs/2607.22928) reports similarities in layout and a gap between the behavior tools described and the interfaces they delivered. Try the control behind each promise.
- Across the wider web, [HTTP Archive’s 2025 analysis](https://almanac.httparchive.org/en/2025/generative-ai) found little support for a distinctive increase in the named purple colors within Tailwind sites. A color or typeface alone tells us little about authorship. A [November 2026 landing-page study](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0362573) found higher expert ratings with structured design constraints. That result concerns landing pages and expert judgments. The cube needs its own usability observation.
- [Naved Alam’s practitioner checklist](https://illos.dev/guides/ai-slop-website-checklist) singles out repetitive uppercase labels. [GOV.UK’s heading guidance](https://design-system.service.gov.uk/styles/headings/) uses sentence case. For this stage, let **Who checks the work?** lead. Keep **AI use cases** in ordinary case and retain **Preview** where it distinguishes a draft. This is a hierarchy decision, with no universal claim about the readability of capitals.

### Rhythm before decoration

Apply Robert Bringhurst’s ideas about proportion, leading and measure to what the reader is doing. Richard Rutter’s web adaptation discusses [line length](https://webtypography.net/2.1.2), [leading](https://webtypography.net/2.2.1) and [vertical intervals](https://webtypography.net/2.2.2). A question can break at a phrase. A tile needs a large word shape and room for its check. A paragraph needs a steady rhythm. Use the same spacing scale to group a label with its answer and separate it from the next question.

## Type roles

| Role | Suggested treatment | Example |
| --- | --- | --- |
| Question | Bricolage 600, 24–32 px, line height 1.2 | Who checks the work? |
| Choice | Bricolage 720 at 90% width, 16–24 px, line height 1.12 | Review together |
| Estimate | Bricolage 600, lining tabular figures, unit beside or below | $62,500 per month |
| Control | Bricolage 500 at normal width, 16 px, line height 1.45 | Replies checked per paid hour |
| Short area or unit | Bricolage 500, 14 px, line height 1.4 | AI use cases |
| Reading | Newsreader 400, 18 px, line height 1.5 | A person checks the details that could change the decision. |

Express the sizes in rem. Start with a 16, 20, 24 and 30 px progression. Keep related lines close, leave a larger break before the next question and align descriptions to a common leading edge. Keep lowercase spacing natural. Use sentence case for headings and preserve the familiar capitals in AI, API and other technical names. Let the corner check confirm selection so the label keeps a steady weight and position. Keep the amount with its period. Use real multiplication and minus signs, and draw the turn arrows as icons with accessible names.

For sustained reading aim for roughly 50–66 characters per line, using the [reading-measure precedent](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/c16a4b5748424c98be5b5ff1b47bd5c4557f5208/visual-fidelity-contracts/foundations/typography-reading-measure.md). A `ch` measures the [advance of a zero](https://www.w3.org/TR/css-values-4/#ch). Inspect actual line endings. A two-line choice can break between words. If the text outgrows the tile, make the face more frontal, give it space or offer the full-width list. Let readers change [text size](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) while preserving the complete action.

## What the specimens showed

In a local Chrome specimen using the study’s choice labels, the 16 px Bricolage cut at weight 720 and 90% width fit the phrases within two lines in a 92 px text area. “Review together” measured about 116 px on a single line. The widest word, “outcomes,” measured about 71 px. The local system fallback also fit the phrases. With ordinary figures, $11,111 and $88,888 measured about 38 and 59 px. With `font-variant-numeric: lining-nums tabular-nums`, each occupied about 57 px. Right-align comparable amounts. These measurements describe flat text before projection. Inspect the chosen tile with its amount, focus and check together on the actual cube.

[Anybody](https://github.com/Etcetera-Type-Co/Anybody) gives a bolder arcade silhouette for about 56 KiB. At normal width “Queue extra work” needed another line in the same space. At 90% width the label fit. [Recursive](https://github.com/arrowtype/recursive) can move from a warmer sans to fixed-width numerals in one family, with a tested Latin file of about 139 KiB. Prefer it if stable emphasis and code become central to the interaction.

## Write the comparison for a conversation

Stephen Few’s guidance on [tables and graphs](https://mail.perceptualedge.com/images/Effective_Chart_Design.pdf) and [color](https://www.perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf) supports a quiet table for looking up amounts, with stronger emphasis where a comparison needs it. Cole Nussbaumer Knaflic shows how [proximity shapes comparison](https://www.storytellingwithdata.com/blog/2017/12/14/how-we-position-and-what-we-compare) and [contrast directs attention](https://www.storytellingwithdata.com/blog/2016/8/24/do-you-see-it). Apply those ideas to a live edit.

At 10,000 AI replies checked a month and $100 per paid hour, the proposed pace requires **125 more paid hours a month**. That sentence is the point of the comparison. Present it when the inputs support it. If a rate is missing, keep the hours and name the field that would complete the estimate.

| Workload | Replies checked per paid hour | Paid hours per month | Monthly cost to check replies |
| --- | ---: | ---: | ---: |
| Current | 20 | 500 | $50,000 |
| Preview | 16 | 625 | $62,500 |
| Difference | 4 fewer | 125 more | $12,500 more |

Reserve saturated colors for the choices that move. Give the table a neutral surface and a single change accent with an explicit label. A higher cost can reflect an intentional quality improvement. Let the presenter explain the tradeoff. The Guide can ask who could cover the additional hours. A reader should be able to identify the changed assumption and consequence with the color removed.

## Loading and rights

Start with the [Bricolage UI cut](https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@16,90..100,400..750&display=swap) at optical size 16, with variable weight 400–750 and width 90–100%. Request [Newsreader regular](https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@18,400&display=swap) at optical size 18 when a reading surface opens. The evaluated Latin WOFF2 files were about 77 KiB and 21 KiB. The full variable pair was about 257 KiB. Measure the effect on first paint in the production build.

Self-host the chosen files. Keep each family’s [copyright and OFL 1.1 notice](https://openfontlicense.org/ofl-faq/) beside the fonts and in the distribution. The study includes the [Bricolage notice](../../study/fonts/bricolage-OFL.txt) and [Newsreader notice](../../study/fonts/newsreader-OFL.txt). Start with `system-ui, sans-serif` and `Georgia, serif` fallbacks. Render controls immediately, reserve space for wrapped labels and keep focus stable when fonts arrive. Let the system provide additional scripts and symbols. Reserve monospace for code and literal identifiers.
