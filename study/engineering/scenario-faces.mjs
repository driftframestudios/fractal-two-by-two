// The labels follow the activity cube in reading order. The stable method ID joins each set to the decision.
// Each entry describes the work, a question to check, the record to inspect and the owner’s action.
export const scenarioFaces = {
  custody: {
    'data/brief': {
      memory: {
        values:["Recall a prior bill","Episodic memory","LangGraph Store","Check case date","Prior case record","Fund analyst"],
        action:"A prior billing case can suggest where to look while the signed terms remain the source for this period.",
        probe:"Was the earlier bill reviewed under terms that applied on its own billing date?",
        record:"Keep the earlier bill, review date and policy version together in the case record.",
        responsibility:"The fund analyst checks whether the earlier case offers a useful lead for this invoice."
      },
      retrieval: {
        values:["Find signed terms","Document search","Elasticsearch","Effective dates","Mandate records","Records owner"],
        action:"Find the mandate and amendments that apply to the invoice period.",
        probe:"Do the mandate and amendments cover the invoice period?",
        record:"Inspect the signed mandate and amendments with their effective dates and fund identifiers.",
        responsibility:"The records owner finds the terms that govern the invoice period and flags date gaps."
      },
      draft: {
        values:["Draft fee brief","LLM drafting","Claude API","Check each claim","Linked passages","Fund controller"],
        action:"Draft a review brief with source passages so the controller can verify its claims.",
        probe:"Can the controller trace each fee claim to a passage in the signed terms?",
        record:"Keep each proposed fee claim beside its linked passage from the signed terms.",
        responsibility:"The fund controller checks the draft against those passages before relying on its claims."
      },
      handoff: {
        values:["Pass bill context","Case handoff","Jira","Check open items","Handoff notes","Next reviewer"],
        action:"Carry the invoice and unresolved questions to the next reviewer.",
        probe:"Does the handoff name every unresolved question for the next reviewer?",
        record:"Keep the invoice reference and unresolved billing questions in the handoff notes.",
        responsibility:"The next reviewer takes up the open questions with the relevant invoice and source records."
      }
    },
    'retrieval/filter': {
      retrieval: {
        values:["Filter fund terms","Scoped retrieval","Elasticsearch","Billing window","Candidate terms","Fund analyst"],
        action:"Restrict the candidate terms to the fund and billing period while retaining relevant amendments.",
        probe:"Does the billing window include amendments effective during the period?",
        record:"Keep the candidate terms with fund identifiers and the effective dates used to filter them.",
        responsibility:"The fund analyst checks that the billing window includes amendments relevant to this fund."
      },
      isolate: {
        values:["Enforce access","Data isolation","Amazon S3","Check permissions","Access policy","Records owner"],
        action:"Apply the reader’s permissions before returning fee documents.",
        probe:"Can a reader without fund access retrieve any fee document?",
        record:"Inspect the access policy and the reader’s current grant for the fee documents.",
        responsibility:"The records owner checks the reader’s permissions before returning the fund’s fee documents."
      },
      benchmark: {
        values:["Check omissions","Recall benchmark","trec_eval","Missed amendments","Reference set","Review lead"],
        action:"Compare retrieved terms with a reviewed set of relevant amendments, including those excluded by the filter.",
        probe:"Which amendments in the reviewed reference set were excluded from the results?",
        record:"Keep the reviewed amendment reference set alongside the returned and excluded search results.",
        responsibility:"The review lead examines relevant amendments omitted by the filter and records coverage gaps."
      },
      rules: {
        values:["Fetch mandate","Exact lookup","PostgreSQL","Mandate version","Mandate ID","Fund controller"],
        action:"Use a known mandate identifier to retrieve the intended record directly.",
        probe:"Does the mandate ID return the version applicable to the invoice period?",
        record:"Retain the mandate identifier and the version retrieved for the specific billing period.",
        responsibility:"The fund controller verifies that the returned mandate is the intended version for this invoice."
      }
    },
    'task/audit': {
      rules: {
        values:["Trace billed fee","Rules and lookup","Drools","Check rate inputs","Decision record","Fee analyst"],
        action:"Record the tier, dates and inputs needed to reconstruct a disputed fee.",
        probe:"Do the recorded valuation, tier and dates reproduce the billed rate?",
        record:"Keep the valuation, billing dates, tier and rate inputs in the decision record.",
        responsibility:"The fee analyst traces the disputed charge through the applicable rate and recorded inputs."
      },
      harness: {
        values:["Replay tier edge","Evaluation harness","pytest","Rate at cutoff","Expected results","Test owner"],
        action:"Replay a charge at a tier or date boundary against an independently expected result.",
        probe:"Does a charge exactly at the tier cutoff match the independently expected result?",
        record:"Retain the boundary fixture and independently expected fee beside the replay result.",
        responsibility:"The test owner compares the fee at the tier cutoff with the expected outcome."
      },
      retrieval: {
        values:["Find fee schedule","Document search","Elasticsearch","Check effective date","Signed schedule","Fund controller"],
        action:"Show the fee schedule effective for the disputed billing period.",
        probe:"Was the signed fee schedule effective throughout the disputed period?",
        record:"Inspect the signed schedule and its effective dates next to the disputed invoice.",
        responsibility:"The fund controller verifies that the schedule applied during the period being billed."
      },
      labor: {
        values:["Plan review time","Human review","Excel","Check capacity","Queue estimate","Review lead"],
        action:"Estimate the review hours needed to resolve disputed charges.",
        probe:"Can the review team resolve the expected disputes within its available hours?",
        record:"Keep the dispute count, review pace and available hours in the queue estimate.",
        responsibility:"The review lead compares estimated investigation time with the hours available to the team."
      }
    },
    'access/approve': {
      access: {
        values:["Approve invoice","Approval workflow","Camunda","Invoice revision","Approval record","Fund controller"],
        action:"Record the controller’s sign-off for the specific invoice before payment proceeds.",
        probe:"Does the approval identify the exact invoice revision being paid?",
        record:"Keep the controller’s approval linked to the precise invoice revision and payment request.",
        responsibility:"The fund controller checks and signs off the specific invoice before payment can proceed."
      },
      durable: {
        values:["Retain bill review","Durable workflow","Temporal","Revised invoice","Review checkpoint","Review coordinator"],
        action:"Resume the same pending invoice review after an interruption.",
        probe:"If the invoice changes during an interruption, does the reviewer see the revised invoice before resuming?",
        record:"Retain the pending review checkpoint with its invoice revision and any later changes.",
        responsibility:"The review coordinator resumes the interrupted review and directs a changed invoice back for review."
      },
      isolate: {
        values:["Limit bill access","Data isolation","PostgreSQL RLS","Check record scope","Access rules","Access owner"],
        action:"Check that the proposed payment action reaches only the permitted invoice.",
        probe:"Can a payment request affect an invoice outside the permitted scope?",
        record:"Inspect the payment action’s target invoice and the relevant record-level access rules.",
        responsibility:"The access owner checks that the proposed action cannot reach an unauthorized invoice."
      },
      handoff: {
        values:["Pass payment case","Case handoff","Jira","Recorded approval","Payment handoff","Payment owner"],
        action:"Send the approved invoice and its approval record to the payment owner.",
        probe:"Does the payment owner receive the approved invoice and its approval record?",
        record:"Keep the approved invoice and its sign-off reference together in the payment handoff.",
        responsibility:"The payment owner receives the approved invoice and verifies the recorded sign-off before acting."
      }
    }
  },
  claims: {
    'data/brief': {
      memory: {
        values:["Recall a prior file","Episodic memory","LangGraph Store","Snapshot date","Prior file notes","Claims analyst"],
        action:"Use the quarter-end version of a similar claim to identify a question for the actuary.",
        probe:"Was the similar claim snapshot available at the quarter-end date being considered?",
        record:"Keep the similar claim’s snapshot date and the notes available at that time.",
        responsibility:"The claims analyst uses the dated prior file to frame a question for the actuary."
      },
      retrieval: {
        values:["Find source history","Document search","Elasticsearch","Payment cutoff","Payment records","Data steward"],
        action:"Find the payment history and case reserves as they stood at quarter end.",
        probe:"Do the payment and reserve records reflect the quarter-end cutoff?",
        record:"Inspect the quarter-end payment history and case reserve records with their timestamps.",
        responsibility:"The data steward assembles the historical records and flags gaps in the quarter-end snapshot."
      },
      draft: {
        values:["Draft file brief","LLM drafting","Claude API","As-of dates","Linked records","Claims reviewer"],
        action:"Draft a file summary with links to the records a reviewer can inspect.",
        probe:"Does each dated statement in the brief link to the appropriate claim record?",
        record:"Keep the draft summary linked to dated claim records supporting each material statement.",
        responsibility:"The claims reviewer checks the as-of dates and verifies the linked source records."
      },
      handoff: {
        values:["Pass review context","Case handoff","Jira","Missing records","Handoff notes","Actuarial reviewer"],
        action:"Carry the snapshot and unresolved questions to the actuarial reviewer.",
        probe:"Does the actuarial reviewer receive a list of records that are missing from the snapshot?",
        record:"Retain the snapshot reference, missing records and unresolved questions in the handoff notes.",
        responsibility:"The actuarial reviewer receives the incomplete file context and follows up on outstanding questions."
      }
    },
    'eval/trace': {
      detect: {
        values:["Spot queue shifts","Anomaly detection","Isolation Forest","Shifts in flags","Quarterly flags","Claims analyst"],
        action:"Flag unusual patterns in completed quarters. An actuary can compare each flag with later claim developments to identify a missed case.",
        probe:"Which quarterly patterns were flagged and how do they differ from prior flags?",
        record:"Keep each anomaly flag with its quarter, inputs and associated outcome observation.",
        responsibility:"The claims analyst investigates unusual patterns without treating a flag as a confirmed missed claim."
      },
      labor: {
        values:["Inspect flagged files","Human review","Excel","Check false alarms","Review notes","Actuarial reviewer"],
        action:"Give reviewers time to inspect flags and distinguish false alarms from material changes.",
        probe:"Did the reviewer distinguish false alarms from material changes and record the reason?",
        record:"Retain review notes distinguishing false alarms from cases that merit further investigation.",
        responsibility:"The actuarial reviewer examines flagged files and records the reasoning behind each assessment."
      },
      workload: {
        values:["Compare quarters","Cohort analysis","Tableau Desktop","Quarter cutoff","Quarterly cohorts","Review lead"],
        action:"For each quarter’s eligible open claims, compare the share of later material increases missed by the original queue, using the same outcome window.",
        probe:"Are the eligible claims and subsequent outcome window defined consistently across quarters?",
        record:"Keep the eligible quarterly cohorts, selection records and consistently defined later outcomes together.",
        responsibility:"The review lead compares the proportion of later material increases missed by each original queue."
      },
      handoff: {
        values:["Pass missed cases","Case handoff","Jira","Assigned analyst","Investigation notes","Claims lead"],
        action:"Carry missed increases and the outcome definition to the person investigating the queue.",
        probe:"Does the investigation record name the analyst responsible for each missed case?",
        record:"Retain the missed-case evidence, outcome definition and assigned analyst in the investigation notes.",
        responsibility:"The claims lead assigns investigation of missed increases with the supporting claim context."
      }
    },
    'task/lead': {
      access: {
        values:["Select review files","Approval workflow","Camunda","Selection authority","Selection record","Actuary"],
        action:"An actuary selects files for investigation while the claims team retains reserve authority.",
        probe:"Is the actuary authorized to select files while reserve changes remain with the claims team?",
        record:"Keep the actuary’s selected file list and the authority recorded for that selection.",
        responsibility:"The actuary records why each selected file warrants investigation and sends the list to the claims team."
      },
      retrieval: {
        values:["Gather claim facts","Document search","Elasticsearch","Available by cutoff","Dated claim records","Claims analyst"],
        action:"Find the source records available at quarter end and flag late-arriving or missing records before the actuary reviews them.",
        probe:"Could the actuary have accessed each cited claim record before the quarter closed?",
        record:"Inspect dated source records and their availability timestamps alongside the quarter-end cutoff.",
        responsibility:"The claims analyst gathers records available at cutoff and flags missing or late arrivals."
      },
      draft: {
        values:["Draft a shortlist","Grounded generation","Claude API","Quarter cutoff","Dated claim notes","Reviewing actuary"],
        action:"Draft reasons from records verified as available at quarter end, with source links. The actuary checks the evidence and chooses the files.",
        probe:"Do the shortlist reasons use only notes available by quarter end?",
        record:"Keep each proposed shortlist reason linked to a claim note available by quarter end.",
        responsibility:"The reviewing actuary checks the cited evidence and chooses which files enter the queue."
      },
      handoff: {
        values:["Send flagged files","Case assignment","Jira","File assignment","Review queue","Claims lead"],
        action:"Send the actuary’s selected files and open questions to the claims team. Reserve changes need their own decision.",
        probe:"Does each selected file reach the assigned claims reviewer with its open questions?",
        record:"Retain the selected file IDs, assignments and open questions in the review queue.",
        responsibility:"The claims lead sends selected files to the claims team without deciding reserve changes."
      }
    },
    'task/rules': {
      rules: {
        values:["Flag cost change","Rules and lookup","Drools","Incurred change","Rule result","Claims analyst"],
        action:"Apply the agreed incurred-cost trigger using inputs available at the selection date and route missing inputs for review.",
        probe:"Does the incurred-cost change use only values available at the selection date?",
        record:"Keep the incurred-cost inputs, selection date and trigger result for each claim.",
        responsibility:"The claims analyst applies the agreed trigger and sends missing-input cases for review."
      },
      harness: {
        values:["Test trigger edge","Evaluation harness","pytest","At the threshold","Expected outcomes","Test owner"],
        action:"Replay cases at the trigger boundary against independently expected flags.",
        probe:"Do cases just below, at and above the trigger match the expected flags?",
        record:"Retain threshold fixtures and independently expected flags for cases around the cutoff.",
        responsibility:"The test owner checks whether the rule handles below, equal and above threshold correctly."
      },
      baseline: {
        values:["Compare queue paths","Paired comparison","Excel","Matched claims","Queue comparison","Review lead"],
        action:"Replay the fixed trigger and current selection process on the same quarter-end files, then compare their later outcomes.",
        probe:"Were both selection paths replayed on the same quarter-end claim files?",
        record:"Keep both queue selections and subsequent outcomes for the same quarter-end claim files.",
        responsibility:"The review lead compares the fixed trigger with the current process on matched files."
      },
      retrieval: {
        values:["Find trigger terms","Document search","Elasticsearch","Check rule version","Agreed trigger","Policy owner"],
        action:"Retrieve the agreed trigger and its applicable version for the review period.",
        probe:"Was the retrieved trigger version in force for the review period?",
        record:"Inspect the agreed trigger and the version effective during the review period.",
        responsibility:"The policy owner retrieves the applicable rule version for the claims team to inspect."
      }
    }
  },
  receipts: {
    'data/combine': {
      flow: {
        values:["Compare records","OCR and matching","Amazon Textract","Delivery date","Scan and manifest","Dispatcher"],
        action:"Run OCR on the scan while fetching the carrier’s dispatch list, then compare the shipment ID and delivery date.",
        probe:"Do the receipt and dispatch record agree on the delivery date as well as the shipment ID?",
        record:"Inspect the original receipt scan and dispatch manifest with shipment ID and delivery date.",
        responsibility:"The dispatcher compares the extracted fields with the carrier’s dispatch record for that delivery."
      },
      retrieval: {
        values:["Find close IDs","Fuzzy search","Elasticsearch","Unclear digit","Candidate IDs","Freight analyst"],
        action:"Search eligible IDs for both plausible readings of a smudged digit and keep close candidates for inspection.",
        probe:"When a digit is smudged, are both plausible eligible shipment IDs shown?",
        record:"Keep both plausible readings of the unclear digit with their candidate shipment IDs.",
        responsibility:"The freight analyst examines close eligible candidates rather than silently selecting one reading."
      },
      draft: {
        values:["Explain a mismatch","Grounded generation","Claude API","Source agreement","Marked passages","Freight clerk"],
        action:"Link each disputed field to the scan or dispatch entry so a clerk can inspect the difference.",
        probe:"Can the clerk trace each mismatch to the corresponding scan or dispatch entry?",
        record:"Retain marked scan and dispatch passages for each disputed carrier, date or shipment field.",
        responsibility:"The freight clerk checks the cited source for each proposed explanation of the mismatch."
      },
      isolate: {
        values:["Limit the search","Row-level security","PostgreSQL","Carrier access","Access decision","Data steward"],
        action:"Check that one carrier’s dispatcher can see only the shipments assigned to that carrier.",
        probe:"Can a dispatcher retrieve a shipment assigned to another carrier?",
        record:"Inspect the carrier assignment and access decision for each shipment returned to a dispatcher.",
        responsibility:"The data steward checks that carrier access is enforced before shipment records are shown."
      }
    },
    'retrieval/filter': {
      retrieval: {
        values:["Narrow shipments","Query filters","Elasticsearch","Delivery window","Matching shipments","Dispatcher"],
        action:"Filter by carrier and delivery window before comparing uncertain shipment IDs.",
        probe:"Does the delivery window include the confirmed shipment for a receipt near the cutoff?",
        record:"Keep matching shipment IDs with the carrier and delivery window used in the search.",
        responsibility:"The dispatcher checks whether the date filter includes shipments relevant to the receipt."
      },
      isolate: {
        values:["Restrict manifests","Access control","Open Policy Agent","Assigned routes","Permission record","Access owner"],
        action:"Check the dispatcher’s route assignments before returning a manifest.",
        probe:"Does the dispatcher’s current route assignment permit access to this manifest?",
        record:"Inspect the dispatcher’s route assignment and permission record for the requested manifest.",
        responsibility:"The access owner verifies current route authority before the manifest is returned."
      },
      benchmark: {
        values:["Find missed loads","Recall at N","trec_eval","Excluded matches","Verified pairs","Quality analyst"],
        action:"For receipts with a confirmed shipment, check whether that shipment survives filtering and appears among the first N results.",
        probe:"How many confirmed shipments are excluded by the filter or missing from the first N results?",
        record:"Keep verified receipt and shipment pairs with their filter and top N retrieval results.",
        responsibility:"The quality analyst identifies confirmed matches excluded by filtering or missing from leading results."
      },
      rules: {
        values:["Look up an ID","Exact lookup","MySQL","Unique match","Shipment record","Dispatch clerk"],
        action:"Use the carrier and confirmed shipment ID together when different carriers can reuse a number.",
        probe:"When carriers reuse a shipment number, does the carrier and ID pair identify the right record?",
        record:"Retain the carrier identifier and confirmed shipment ID with the returned shipment record.",
        responsibility:"The dispatch clerk checks that the combined key identifies the intended carrier’s shipment."
      }
    },
    'workload/route': {
      predict: {
        values:["Rank exceptions","Risk scoring","XGBoost","Wrong matches","Labeled receipts","Freight analyst"],
        action:"Use previously resolved receipts to test whether a risk score brings costly mismatches to the front of the queue.",
        probe:"On held-out resolved receipts, do wrong matches appear early enough in the ranked queue for review?",
        record:"Keep held-out labeled receipts, predicted risk scores and the resulting exception order.",
        responsibility:"The freight analyst tests whether costly wrong matches reach the front of the queue."
      },
      rules: {
        values:["Flag conflicts","Decision rules","Drools","Carrier mismatch","Rule result","Dispatch lead"],
        action:"Route a receipt to a dispatcher when the scanned carrier conflicts with the proposed shipment.",
        probe:"Does a carrier mismatch route the receipt to a dispatcher?",
        record:"Retain the scanned carrier, proposed shipment carrier and resulting rule decision together.",
        responsibility:"The dispatch lead routes conflicting carrier information to a dispatcher for examination."
      },
      labor: {
        values:["Staff the queue","Capacity planning","LibreOffice Calc","Hours available","Shift roster","Shift supervisor"],
        action:"Compare the time needed to resolve uncertain receipts with paid hours available on the shift.",
        probe:"Do available paid hours cover the estimated time for uncertain receipts on the shift?",
        record:"Keep the shift roster, available paid hours and estimated time for uncertain receipts.",
        responsibility:"The shift supervisor compares review demand with the staff hours available for that shift."
      },
      benchmark: {
        values:["Audit clear cases","Error analysis","scikit-learn","Missed errors","Audit sample","Quality reviewer"],
        action:"Inspect a sample of automatically matched receipts to find wrong assignments that bypassed the queue.",
        probe:"In the audit sample of clear matches, how many assignments were wrong?",
        record:"Retain the sampled automatic matches and independently verified shipment assignments for comparison.",
        responsibility:"The quality reviewer inspects clear cases for incorrect matches that bypassed the queue."
      }
    },
    'access/approve': {
      access: {
        values:["Approve payment","Approval workflow","Camunda","Amount and payee","Approval record","Payment approver"],
        action:"An authorized reviewer checks each receipt, shipment, payee and amount before approving payment.",
        probe:"Does the approval record identify the checked amount and the intended payee?",
        record:"Keep the approved amount, payee, receipt and shipment reference in the approval record.",
        responsibility:"The payment approver checks the complete payment proposal and records the decision before release."
      },
      durable: {
        values:["Hold the proposal","Durable execution","Temporal","Revised amount","Payment version","Accounts clerk"],
        action:"If the amount changes while approval is pending, show the revised proposal for a fresh decision.",
        probe:"If the amount changes while approval is pending, is the revised amount presented for a fresh decision?",
        record:"Retain the original and revised payment versions with their pending approval state.",
        responsibility:"The accounts clerk presents a changed amount for a fresh decision before payment proceeds."
      },
      isolate: {
        values:["Limit the payment","Access control","Open Policy Agent","Payment authority","Authority record","Finance controller"],
        action:"Check that the approver can authorize this amount for the account that will pay the carrier.",
        probe:"Does the approver have authority for this amount and paying account?",
        record:"Inspect the approver’s authority record for the amount and the paying account.",
        responsibility:"The finance controller checks whether this approver can authorize the proposed carrier payment."
      },
      handoff: {
        values:["Send to treasury","Payment handoff","PostgreSQL","Duplicate request","Payment reference","Treasury operator"],
        action:"Give treasury a unique payment reference and the approved amount. Reconcile a delayed reply before submitting the transfer again.",
        probe:"After a delayed reply, can treasury use the payment reference to check for an existing transfer before retrying?",
        record:"Keep the payment reference, approved amount and any treasury response or reconciliation notes.",
        responsibility:"The treasury operator checks a delayed transfer’s status before attempting another submission."
      }
    }
  },
  knowledge: {
    'data/brief': {
      memory: {
        values:["Recall a ruling","Episodic memory","LangGraph Store","Prior booking","Earlier case","Expense reviewer"],
        action:"Retrieve a similar booking and check which policy version the earlier reviewer used.",
        probe:"Which policy version applied to the earlier booking and was it the one the reviewer used?",
        record:"Keep the earlier booking date, policy version and review decision in the case record.",
        responsibility:"The expense reviewer checks whether the earlier ruling used the policy applicable at that time."
      },
      retrieval: {
        values:["Find signed terms","Full-text search","PostgreSQL","Effective dates","Signed amendment","Policy analyst"],
        action:"Locate the signed policy and any regional amendments in force on the booking date.",
        probe:"Were the signed policy and regional amendment effective on the booking date?",
        record:"Inspect the signed policy and regional amendments with their effective date ranges.",
        responsibility:"The policy analyst locates the terms that applied to this employee’s booking date."
      },
      draft: {
        values:["Draft the brief","Grounded generation","Claude API","Quoted wording","Cited clauses","Travel specialist"],
        action:"Link the proposed answer to the wording that sets the limit and any exception that changes it.",
        probe:"Does the cited wording support both the proposed limit and any stated exception?",
        record:"Keep cited policy wording beside the proposed limit and any relevant exception.",
        responsibility:"The travel specialist checks that the source wording supports the proposed answer."
      },
      handoff: {
        values:["Pass open questions","Case management","ServiceNow","Unresolved dates","Review notes","Policy owner"],
        action:"Send conflicting effective dates and both source versions to the person responsible for the policy.",
        probe:"Are both conflicting versions and their unresolved effective dates included in the handoff?",
        record:"Retain both conflicting policy versions and their unresolved dates in the review notes.",
        responsibility:"The policy owner investigates the date conflict and determines which source governs the booking."
      }
    },
    'governance/scope': {
      isolate: {
        values:["Limit documents","Row-level security","PostgreSQL","Regional access","Document grants","Data steward"],
        action:"Apply the reader’s current access rights to archived policies as well as current ones.",
        probe:"Can a reader without regional access retrieve an archived policy from that region?",
        record:"Inspect current regional grants alongside the archived and current documents returned to the reader.",
        responsibility:"The data steward applies present access rights even when the requested policy is historical."
      },
      access: {
        values:["Verify the reader","Token validation","Keycloak","Token scope","Access decision","Identity engineer"],
        action:"Check that the current credential permits this reader to request the policy collection.",
        probe:"Does the current token permit this reader to request the policy collection?",
        record:"Keep the token scope and the resulting authorization decision for this policy request.",
        responsibility:"The identity engineer checks the credential and whether it permits access to the collection."
      },
      retrieval: {
        values:["Find eligible text","Filtered search","Elasticsearch","Booking date","Eligible clauses","Search engineer"],
        action:"Within the permitted documents, use the booking date and location to choose the applicable clauses.",
        probe:"Do the returned clauses apply to the booking date and location?",
        record:"Retain the booking date, location and returned clauses used in the search.",
        responsibility:"The search engineer filters permitted documents to clauses applicable to the booking context."
      },
      harness: {
        values:["Test lost access","Regression test","Playwright","Cached answer","Revocation test","Test engineer"],
        action:"After access is withdrawn, repeat the question and check both the answer and any cached citation.",
        probe:"After access is removed, can the reader still obtain the answer or cached citation?",
        record:"Keep the revocation test result for both the answer and any cached citation.",
        responsibility:"The test engineer repeats the request after access is withdrawn and inspects both responses."
      }
    },
    'retrieval/cite': {
      retrieval: {
        values:["Rank clauses","Hybrid search","Elasticsearch","Leading passage","Ranked results","Search engineer"],
        action:"Rank eligible clauses using the traveler’s wording and the exact terms in the policy.",
        probe:"Does the leading passage actually address the traveler’s question and the policy terms?",
        record:"Keep the ranked eligible passages and the travel question used to retrieve them.",
        responsibility:"The search engineer checks whether leading passages address the traveler’s policy question."
      },
      benchmark: {
        values:["Score relevance","Precision at N","trec_eval","Irrelevant hits","Relevance labels","Evaluation lead"],
        action:"For a fixed cutoff N, measure the share of the first N passages that reviewers marked relevant.",
        probe:"Of the first N passages, how many did reviewers label irrelevant?",
        record:"Retain relevance labels and the first N results for the same test question.",
        responsibility:"The evaluation lead calculates how many leading passages reviewers marked relevant or irrelevant."
      },
      labor: {
        values:["Resolve disputes","Adjudication","Label Studio","Conflicting labels","Ruling notes","Policy owner"],
        action:"Have a policy specialist resolve whether a disputed regional clause applies to this booking.",
        probe:"Did the policy specialist record a resolution for each conflicting relevance label?",
        record:"Keep conflicting labels and the policy specialist’s rationale in the ruling notes.",
        responsibility:"The policy owner resolves disputed applicability for the booking and records the reason."
      },
      judge: {
        values:["Check factual support","LLM-as-judge","Ragas Faithfulness","Unsupported claim","Claim and source","Expense reviewer"],
        action:"Score whether the cited passage supports the claim, then have a reviewer resolve uncertain or unsupported claims. Check the accuracy and date of the source separately.",
        probe:"Does the cited passage support the specific claim, and is the source itself accurate for the booking date?",
        record:"Retain each answer claim with its cited passage and the source’s date.",
        responsibility:"The expense reviewer inspects unsupported or uncertain claims and verifies source accuracy separately."
      }
    },
    'retrieval/filter': {
      retrieval: {
        values:["Find exceptions","Metadata filters","Elasticsearch","Local amendments","Candidate clauses","Policy analyst"],
        action:"Search for amendments that could change the rule for this region and booking date. Check the candidate list against a reviewed reference set.",
        probe:"Does the candidate set include the local amendment for this region and booking date?",
        record:"Keep candidate amendments with the region, booking date and reviewed reference set.",
        responsibility:"The policy analyst searches for applicable exceptions and investigates gaps against the reference set."
      },
      isolate: {
        values:["Check permissions","Access control","Open Policy Agent","Restricted annex","Access decision","Access owner"],
        action:"When an annex needs additional permission, send the question to an authorized reviewer.",
        probe:"Is a restricted annex withheld until an authorized reviewer handles the question?",
        record:"Inspect the restricted annex’s permission rule and the decision for this requester.",
        responsibility:"The access owner routes a restricted question to a reviewer authorized to inspect the annex."
      },
      benchmark: {
        values:["Measure coverage","Recall at N","trec_eval","Missed exceptions","Reference clauses","Evaluation lead"],
        action:"Compare the first N results with the reviewed reference set of applicable exceptions. Investigate omissions and gaps in the reference set.",
        probe:"Which applicable exceptions in the reference set are missing from the first N results?",
        record:"Retain the reviewed applicable exceptions and first N search results for comparison.",
        responsibility:"The evaluation lead identifies exceptions missed by retrieval and examines gaps in the reference set."
      },
      rules: {
        values:["Open an amendment","Exact lookup","PostgreSQL","Correct revision","Amendment ID","Expense reviewer"],
        action:"Open the signed amendment by identifier and verify that the version covered the booking date.",
        probe:"Does the amendment ID open the signed revision effective on the booking date?",
        record:"Keep the amendment identifier, signed revision and dates covering the employee’s booking.",
        responsibility:"The expense reviewer opens the specified amendment and verifies its effective period."
      }
    }
  },
  software: {
    'eval/stage': {
      release: {
        values:["Stage the fix","Canary release","Argo Rollouts","Stop condition","Canary metrics","Release lead"],
        action:"Send a small share of eligible traffic to the patch and pause if the agreed error limit is crossed.",
        probe:"Does the rollout pause when the agreed canary error limit is crossed?",
        record:"Keep the canary metrics, traffic exposure and agreed stop condition for the release.",
        responsibility:"The release lead monitors the pilot and pauses it if the defined limit is crossed."
      },
      harness: {
        values:["Replay the bug","Regression test","pytest","Original failure","Before and after","Test engineer"],
        action:"Run the same failing example against the original commit and the patch in a clean environment.",
        probe:"Does the same fixture fail on the original commit and pass on the patch?",
        record:"Retain the original and patched commit IDs with the same regression fixture results.",
        responsibility:"The test engineer replays the failure on both revisions in a clean environment."
      },
      benchmark: {
        values:["Check for regressions","Paired evaluation","GitHub Actions","New failures","Matched test runs","Repository owner"],
        action:"Compare both revisions on the same cases and inspect any behavior that got worse.",
        probe:"Which tests fail on the patch but pass on the original revision under the same conditions?",
        record:"Keep matched test runs and identify cases whose behavior differs between revisions.",
        responsibility:"The repository owner investigates new failures before deciding whether the patch is ready."
      },
      handoff: {
        values:["Plan a reversal","Release handoff","GitHub Releases","Restore target","Prior build ID","On-call engineer"],
        action:"Identify the last compatible build and give the operator the steps to verify recovery.",
        probe:"Is the proposed restore target compatible and are its recovery checks available to the operator?",
        record:"Retain the prior build ID, compatibility information and recovery steps in the release handoff.",
        responsibility:"The on-call engineer identifies the restore target and verifies recovery after any reversal."
      }
    },
    'access/approve': {
      access: {
        values:["Approve the patch","Code review","GitHub reviews","Latest commit","Review decision","Maintainer"],
        action:"Ask the code owner to inspect the exact revision that will merge, including any changes since the last review.",
        probe:"Does the review cover the exact commit that will merge, including changes made after earlier approval?",
        record:"Keep the review decision attached to the exact commit proposed for merging.",
        responsibility:"The maintainer reviews the current revision and checks changes made since earlier approval."
      },
      durable: {
        values:["Keep the candidate","Artifact versioning","OCI registry","Build identity","Image digest","Build engineer"],
        action:"Tie the tested artifact to its digest so a mutable tag cannot silently change the proposed release.",
        probe:"Does the release artifact digest match the digest that was tested?",
        record:"Retain the tested image digest with the artifact selected for the release.",
        responsibility:"The build engineer matches the candidate artifact to the tested immutable digest."
      },
      isolate: {
        values:["Limit CI access","Least privilege","GitHub Actions","Token permissions","Workflow policy","Security lead"],
        action:"Check which repository permissions the proposed workflow needs before running it with trusted credentials.",
        probe:"Does the workflow token have any repository permissions beyond those its jobs require?",
        record:"Inspect the workflow policy and token permissions required by each proposed job.",
        responsibility:"The security lead checks that trusted credentials grant only the repository access needed."
      },
      handoff: {
        values:["Send the verdict","Release handoff","GitHub Checks","Required results","Check run IDs","Release manager"],
        action:"Give the release manager the approved commit and its required checks before deployment.",
        probe:"Do the required check results belong to the approved commit?",
        record:"Keep the approved commit and required check run IDs together for release.",
        responsibility:"The release manager checks those results against the candidate commit before deployment."
      }
    },
    'delivery/reviewChange': {
      release: {
        values:["Inspect the fix","CI verification","GitHub Actions","Relevant test ran","Job log","Maintainer"],
        action:"Inspect the exact failing behavior in the job log, including which test ran and which commit it exercised.",
        probe:"Does the job log show the relevant test ran against the proposed commit?",
        record:"Inspect the job log for the test name, exercised commit and observed behavior.",
        responsibility:"The maintainer checks whether automated evidence addresses the bug the patch claims to fix."
      },
      harness: {
        values:["Replay the failure","Regression test","pytest","Bug reproduced","Failure fixture","Test engineer"],
        action:"A useful regression case fails on the original revision and passes on the proposed patch.",
        probe:"Does the regression fixture reproduce the bug on the old revision and pass on the patch?",
        record:"Retain the failure fixture and its results on both original and patched revisions.",
        responsibility:"The test engineer checks that the fixture reproduces the original failure and exercises the fix."
      },
      benchmark: {
        values:["Compare behavior","Paired benchmark","SWE-bench harness","Same environment","Task results","Evaluation lead"],
        action:"For compatible benchmark tasks, hold the environment and task fixed while comparing the proposed and reference patches.",
        probe:"Were the proposed and reference patches tested on the same task in the same environment?",
        record:"Keep both task results with the benchmark task and environment held constant.",
        responsibility:"The evaluation lead compares proposed and reference patches under the same benchmark conditions."
      },
      labor: {
        values:["Assign review time","Capacity planning","LibreOffice Calc","Open reviews","Review roster","Team lead"],
        action:"Allow time to inspect the patch and resolve discrepancies between the test result and the reported bug.",
        probe:"Does the review roster leave time to investigate discrepancies in the open reviews?",
        record:"Retain the open review list, reviewer roster and time allocated to resolve discrepancies.",
        responsibility:"The team lead assigns time for the maintainer to examine the patch and evidence."
      }
    },
    'delivery/join': {
      release: {
        values:["Check the contract","Contract testing","Pact","Client compatibility","Verified contracts","API owner"],
        action:"Verify consumer contract examples against the proposed service and inspect which client versions are covered.",
        probe:"Which client versions are covered by verified contracts against the proposed service?",
        record:"Keep the verified consumer contracts and the client versions each contract covers.",
        responsibility:"The API owner inspects whether the proposed service satisfies the covered client expectations."
      },
      harness: {
        values:["Recreate the fault","Integration test","Testcontainers","Version mismatch","Service fixtures","Test engineer"],
        action:"Start the affected service versions together and reproduce the failing interaction before checking the fix.",
        probe:"Do the affected service versions reproduce the original interaction failure together?",
        record:"Retain the relevant service versions, test fixtures and reproduced interaction failure.",
        responsibility:"The test engineer starts the affected services together and checks the failure before the fix."
      },
      flow: {
        values:["Order the rollout","Rollout orchestration","Argo Workflows","Mixed versions","Deployment plan","Release lead"],
        action:"Plan the order of dependent changes and verify which old and new service versions must coexist during rollout.",
        probe:"Can each old and new service version communicate with its counterpart during the rollout?",
        record:"Keep the rollout order and the compatible old and new version pairs in the plan.",
        responsibility:"The release lead coordinates dependent deployments so compatible service versions coexist during rollout."
      },
      handoff: {
        values:["Plan the rollback","Recovery handoff","GitHub Issues","Rollback order","Recovery checklist","On-call engineer"],
        action:"Identify the compatible version pair and who verifies the client after a rollback.",
        probe:"Does the recovery checklist name a compatible version pair and the person who will verify the client?",
        record:"Retain the compatible rollback pair, execution order and client verification owner in the checklist.",
        responsibility:"The on-call engineer follows the recovery order and coordinates verification of the affected client."
      }
    }
  },
  manufacturing: {
    'model/reserve': {
      models: {
        values:["Size the model","Inference serving","Triton Inference Server","Line speed","Latency trace","ML engineer"],
        action:"Measure end-to-end delay for every camera view at peak arrival rate and compare it with the time available before inspection.",
        probe:"At peak line speed, does the slowest required camera view finish before the part reaches inspection?",
        record:"Keep per-view latency traces, peak arrival rate and the available time before inspection.",
        responsibility:"The ML engineer compares end-to-end scoring delay with the moving line’s inspection window."
      },
      benchmark: {
        values:["Replay peak demand","Load testing","Perf Analyzer","Burst latency","Timed image batch","Test engineer"],
        action:"Replay actual arrival intervals and camera counts, including the busiest production lot.",
        probe:"Does the load replay include the observed bursts and number of camera views per part?",
        record:"Retain the timed image batch with observed camera counts and peak arrival intervals.",
        responsibility:"The test engineer replays the busiest load and measures inference response latency."
      },
      tools: {
        values:["Limit each camera","Rate limiting","Envoy","Starved cameras","Queue delays","Platform engineer"],
        action:"Check whether a busy camera can delay images from a second line beyond its inspection window.",
        probe:"Can a busy camera delay another line’s images past its inspection window?",
        record:"Keep per-camera queue delays and inspection deadlines for each line under the load test.",
        responsibility:"The platform engineer checks whether one camera’s traffic starves another line’s requests."
      },
      baseline: {
        values:["Price idle time","Cost comparison","LibreOffice Calc","Idle shifts","Shift schedule","Operations lead"],
        action:"Compare reserved and on-demand capacity over the same shift schedule, including time when the line is idle.",
        probe:"Does the capacity comparison include idle shifts for both reservation and on-demand options?",
        record:"Retain the shift schedule and capacity cost assumptions, including periods when the line is idle.",
        responsibility:"The operations lead compares reserved and on-demand capacity over the same operating schedule."
      }
    },
    'eval/trace': {
      detect: {
        values:["Spot lighting drift","Anomaly detection","PatchCore","Glare vs. defects","Image regions","Vision engineer"],
        action:"Check whether a rise in anomaly scores follows a change in lighting or a change in surface quality.",
        probe:"Do the flagged image regions coincide with glare, an independently confirmed defect, or both?",
        record:"Keep anomaly scores and flagged image regions with lighting conditions and inspection outcomes.",
        responsibility:"The vision engineer investigates whether higher scores follow glare or actual surface changes."
      },
      labor: {
        values:["Inspect flagged parts","Manual inspection","Label Studio","False alarms","Inspector labels","Quality inspector"],
        action:"An inspector examines the physical part independently, keeps its camera views together, and records one decision per part.",
        probe:"Did an inspector record one independent physical decision for the flagged part and its camera views?",
        record:"Retain the inspector’s independent part decision and all associated camera views together.",
        responsibility:"The quality inspector examines the physical part and records one decision for that part."
      },
      workload: {
        values:["Compare lots","Rate comparison","pandas","Missed defects","Lot audit sample","Quality analyst"],
        action:"Compare the share of independently confirmed defects that screening missed across comparable lots.",
        probe:"What share of independently confirmed defects did screening miss in each comparable lot?",
        record:"Keep the lot audit sample, independent defect labels and screening results together.",
        responsibility:"The quality analyst compares the proportion of confirmed defects missed across comparable lots."
      },
      handoff: {
        values:["Escalate misses","Issue tracking","Jira","Affected lot","Defect report","Quality lead"],
        action:"Send the part ID, lot and inspection evidence to the person responsible for the process change.",
        probe:"Does the defect report identify the affected lot, part and inspection evidence?",
        record:"Retain the affected lot, part identifier and inspection evidence in the defect report.",
        responsibility:"The quality lead sends the evidence to the person responsible for investigating the process."
      }
    },
    'workload/route': {
      predict: {
        values:["Rank suspect parts","Defect scoring","XGBoost","Ranking quality","Part scores","ML engineer"],
        action:"Use labeled part-level features to test whether likely defects reach the inspector early.",
        probe:"On held-out labeled parts, do actual defects appear early in the inspection ranking?",
        record:"Keep held-out part labels, model scores and inspection order for the ranking test.",
        responsibility:"The ML engineer checks whether the ranking brings likely defects to inspectors early."
      },
      rules: {
        values:["Route for inspection","Decision rules","Drools","Repeat flags","Unique part IDs","Line supervisor"],
        action:"Route a part once even when several camera views flag the same defect.",
        probe:"If several camera views flag the same part, is it routed only once?",
        record:"Retain the camera flags and unique physical part ID used for each routing decision.",
        responsibility:"The line supervisor checks that multiple image flags produce only one inspection route."
      },
      labor: {
        values:["Staff inspection","Queue planning","LibreOffice Calc","Shift capacity","Timed inspections","Shift lead"],
        action:"Compare physical parts awaiting inspection with the number inspectors can check during the shift.",
        probe:"Can the inspectors on this shift examine the queued physical parts in the available time?",
        record:"Keep the number of queued parts, timed inspections and staffed shift hours together.",
        responsibility:"The shift lead compares physical inspection demand with available inspector capacity."
      },
      benchmark: {
        values:["Audit passed parts","Error analysis","scikit-learn","Missed defects","Independent labels","Quality engineer"],
        action:"Inspect a representative sample of passed parts independently. Use the sample design to estimate how often screening lets a defect through.",
        probe:"What defects appear in a representative independent sample of passed parts?",
        record:"Retain the sampling method, passed part records and independent inspection labels for analysis.",
        responsibility:"The quality engineer estimates missed defects using the design of the passed-part sample."
      }
    },
    'workload/automate': {
      predict: {
        values:["Select gauge checks","Classification","scikit-learn","Measurable defect","Labeled parts","Vision engineer"],
        action:"Send suitable defects to the gauge and route visual issues outside its measurement range to an inspector.",
        probe:"Does the classifier route a visual defect outside the gauge’s measurement range to an inspector?",
        record:"Keep labeled parts and classification results showing which defects the gauge can measure.",
        responsibility:"The vision engineer routes suitable defects to the gauge and other visual issues to inspection."
      },
      rules: {
        values:["Apply tolerances","Threshold rule","PLC logic","Limit cases","Gauge readings","Process engineer"],
        action:"For a measurable defect, compare the calibrated reading with the applicable engineering tolerance.",
        probe:"Do readings at each tolerance limit follow the intended accept or reject rule?",
        record:"Retain calibrated gauge readings and the applicable tolerance limits for each measured part.",
        responsibility:"The process engineer compares the measured value with the approved engineering tolerance."
      },
      labor: {
        values:["Sample gauge decisions","Human review","Label Studio","Disputed measurements","Inspection labels","Quality inspector"],
        action:"Inspect a sample of accepted and rejected parts independently and record discrepancies. Separately validate gauge repeatability across operators and parts.",
        probe:"Did independent inspection resolve disputed measurements in the sample of accepted and rejected parts?",
        record:"Keep independent inspection labels and disputed measurements for sampled accepted and rejected parts.",
        responsibility:"The quality inspector examines sampled decisions and records discrepancies for follow-up."
      },
      benchmark: {
        values:["Check missed parts","Confusion matrix","pandas","False negatives","Reference checks","Quality engineer"],
        action:"Compare the gauge decision with an independent reference for each part, including parts the gauge accepted.",
        probe:"How many independently confirmed defective parts did the gauge accept?",
        record:"Retain gauge decisions and independent reference checks for both accepted and rejected parts.",
        responsibility:"The quality engineer compares decisions with the reference and counts missed defective parts."
      }
    }
  },
  service: {
    'governance/scope': {
      isolate: {
        values:["Limit case access","Row-level security","PostgreSQL","Account boundary","Case permissions","Data steward"],
        action:"Check that the order belongs to the verified customer before adding it to the support case.",
        probe:"Does the order belong to the verified customer whose case is being opened?",
        record:"Inspect the verified customer, order identifier and case permissions before joining records.",
        responsibility:"The data steward checks that the order belongs to the customer whose case is open."
      },
      access: {
        values:["Check team access","Token validation","Keycloak","Recipient scope","Team entitlement","Access owner"],
        action:"Validate the requester’s credential and check the receiving team’s current entitlement to read and follow up on this case.",
        probe:"Can the receiving team currently read this case and perform the proposed follow-up?",
        record:"Record the requester’s identifier, the validation result and the receiving team’s access decision.",
        responsibility:"The access owner checks whether the receiving team can read and follow up on this case."
      },
      retrieval: {
        values:["Find prior contacts","Filtered search","Elasticsearch","Correct order","Contact history","Support agent"],
        action:"Find phone and chat records for this customer and order while keeping unrelated purchases separate.",
        probe:"Do the phone and chat records refer to this order rather than another purchase?",
        record:"Retain contact history tagged with the customer and order identifiers used for filtering.",
        responsibility:"The support agent finds relevant phone and chat records while excluding unrelated purchases."
      },
      harness: {
        values:["Test reassignment","Regression test","Playwright","Former team access","Access test","Test engineer"],
        action:"After the case moves, check whether an agent who lost permission can still open a cached transcript.",
        probe:"After reassignment removes access, can the former team still open a cached transcript?",
        record:"Keep the reassignment test and the former team’s result when opening a cached transcript.",
        responsibility:"The test engineer checks that withdrawn access also blocks a previously cached case transcript."
      }
    },
    'data/combine': {
      flow: {
        values:["Align the timeline","Parallel reads","AWS Step Functions","Latest status","Order timeline","Service agent"],
        action:"Compare the times of the phone call, chat and most recent shipping update before repeating an earlier action.",
        probe:"Is the shipping status newer than the phone and chat actions recorded in the timeline?",
        record:"Keep the phone, chat and shipping timestamps together in the order timeline.",
        responsibility:"The service agent checks the latest status before repeating a previously completed action."
      },
      retrieval: {
        values:["Find prior actions","Hybrid search","Elasticsearch","Earlier promise","Contact excerpts","Case specialist"],
        action:"Search by order number and wording to find whether a replacement was already promised.",
        probe:"Do earlier messages show that a replacement was already promised for this order?",
        record:"Retain contact excerpts showing the order number and any prior replacement promise.",
        responsibility:"The case specialist searches earlier contacts to establish what the customer was already promised."
      },
      draft: {
        values:["Draft a handover","Grounded generation","Claude API","Open commitments","Cited summary","Queue supervisor"],
        action:"Link completed actions and outstanding promises to the original messages so the next agent can verify them.",
        probe:"Can the next agent trace each outstanding commitment to the original message?",
        record:"Keep each completed action and open commitment linked to its original message.",
        responsibility:"The queue supervisor checks the handover summary so the receiving agent can verify it."
      },
      isolate: {
        values:["Protect the notes","Access control","Open Policy Agent","Private fields","Field permissions","Privacy lead"],
        action:"Restrict internal notes to authorized roles when preparing the receiving team’s view.",
        probe:"Are internal notes excluded from the view of a team without permission to see them?",
        record:"Inspect the receiving team’s field permissions and the internal notes selected for sharing.",
        responsibility:"The privacy lead restricts private fields to roles authorized to see those notes."
      }
    },
    'access/preview': {
      durable: {
        values:["Preview the route","Optimistic locking","PostgreSQL","New assignment","Case version","Support agent"],
        action:"Compare the proposed destination with the latest assignment before moving the case.",
        probe:"If another agent changes the assignment, does the preview show the new case version before transfer?",
        record:"Keep the proposed destination and current case version with the latest assignment.",
        responsibility:"The support agent checks for a changed assignment before moving the customer’s case."
      },
      access: {
        values:["Verify the transfer","Role-based access","Keycloak","Agent authority","Transfer grant","Queue supervisor"],
        action:"Check whether the agent can move this case into the selected specialist queue.",
        probe:"Is this agent authorized to move the case into the selected specialist queue?",
        record:"Inspect the agent’s transfer grant for the selected specialist queue and case.",
        responsibility:"The queue supervisor verifies that the agent has authority to make this transfer."
      },
      rules: {
        values:["Choose a queue","Routing rules","Amazon Connect","Staffed hours","Queue schedule","Routing lead"],
        action:"Check queue hours and specialist availability before sending the customer to another team.",
        probe:"Is the chosen queue staffed and able to receive this case at the intended time?",
        record:"Keep the specialist queue schedule and staffing information used for the routing decision.",
        responsibility:"The routing lead checks that the selected team is available to receive the case."
      },
      harness: {
        values:["Test a retry","Recovery testing","Playwright","Duplicate transfer","Transfer history","Test engineer"],
        action:"Interrupt a transfer after submission and verify that the agent can recover the one accepted assignment.",
        probe:"After an interrupted submission and retry, does the case have only one accepted assignment?",
        record:"Retain the transfer history and recovery test showing accepted assignments after an interruption.",
        responsibility:"The test engineer interrupts and retries a transfer, then checks the accepted assignment count."
      }
    },
    'access/approve': {
      access: {
        values:["Approve a handover","Approval workflow","Camunda","Named partner","Approval record","Service supervisor"],
        action:"An authorized reviewer confirms the partner and the exact case details to send before each transfer.",
        probe:"Does the approval name the receiving partner and the exact case details to be sent?",
        record:"Keep the named partner, approved case details and reviewer decision together in the record.",
        responsibility:"The service supervisor confirms the recipient and precise information before authorizing each handover."
      },
      durable: {
        values:["Keep the draft","Durable execution","Temporal","Changed details","Handover version","Case owner"],
        action:"When the case changes during a delay, return the revised handover to the reviewer.",
        probe:"If case details change while approval is pending, is the revised handover returned for review?",
        record:"Retain the pending handover version and any changed case details during the delay.",
        responsibility:"The case owner returns revised details for another review when the case changes."
      },
      isolate: {
        values:["Limit shared fields","Field filtering","Open Policy Agent","Private notes","Approved fields","Privacy lead"],
        action:"Compare the outgoing details with the fields the partner may receive for this order.",
        probe:"Are private notes excluded from the fields approved for this partner?",
        record:"Inspect the approved partner fields alongside the exact outgoing case details and private notes.",
        responsibility:"The privacy lead checks that the handover excludes fields the partner cannot receive."
      },
      handoff: {
        values:["Confirm receipt","Case tracking","ServiceNow","Partner acceptance","Partner case ID","Partner liaison"],
        action:"Ask the partner to return its case ID so the support team can track who accepted the work.",
        probe:"Did the partner acknowledge the handover and provide its case ID?",
        record:"Keep the partner’s acceptance and case ID with the original support case.",
        responsibility:"The partner liaison follows up for an acknowledgment that identifies who accepted the work."
      }
    }
  },
  procurement: {
    'governance/isolate': {
      isolate: {
        values:["Separate bid work","Data isolation","Amazon S3","Check supplier scope","Bid partitions","Procurement lead"],
        action:"Keep each supplier’s submission within its authorized boundary.",
        probe:"Can a reviewer assigned to one supplier open another supplier’s bid partition?",
        record:"Inspect bid partitions and access grants that identify each supplier’s authorized workspace.",
        responsibility:"The procurement lead checks that supplier submissions stay within their assigned processing boundaries."
      },
      tools: {
        values:["Limit bid tools","Tool gateway","Kong Gateway","Check allowed actions","Gateway policy","System owner"],
        action:"Restrict tools available to bid processing and treat supplier text as unverified material.",
        probe:"Can submitted bid text cause the processor to invoke a tool outside the allowed actions?",
        record:"Keep the gateway policy listing permitted actions and the resources each action can reach.",
        responsibility:"The system owner restricts bid-processing tools and treats supplier instructions as unverified input."
      },
      access: {
        values:["Verify bid access","Token validation","Keycloak","Check reader rights","Access grants","Access owner"],
        action:"Check a reader’s current authority before opening a supplier workspace.",
        probe:"Does the reader’s current grant permit access to this supplier workspace?",
        record:"Inspect the reader’s current identity and access grant for the requested supplier workspace.",
        responsibility:"The access owner verifies the reader’s authority before the workspace opens for review."
      },
      harness: {
        values:["Test separation","Evaluation harness","pytest","Cross-bid access","Isolation results","Test owner"],
        action:"Run the same request under different identities and inspect which bids each can access.",
        probe:"Do identical requests under different identities return only their permitted bids?",
        record:"Retain cross-bid test requests, identities and the submissions each identity could retrieve.",
        responsibility:"The test owner exercises the same request under different identities and investigates any leakage."
      }
    },
    'retrieval/filter': {
      retrieval: {
        values:["Find bid sections","Scoped retrieval","Elasticsearch","Check amendment scope","Candidate sections","Buyer"],
        action:"Collect the relevant sections for each amended requirement and keep omissions visible.",
        probe:"Do the candidate bid sections address the applicable amended requirement?",
        record:"Keep candidate bid passages with the amended requirement and its applicable version.",
        responsibility:"The buyer checks which submitted sections address each amended requirement and notes omissions."
      },
      isolate: {
        values:["Enforce bid access","Data isolation","PostgreSQL RLS","Reviewer access","Access policy","Records owner"],
        action:"Apply the reader’s permissions before returning bid sections.",
        probe:"Can a reviewer without access retrieve a restricted bid section?",
        record:"Inspect the reader’s grant and the row policy for each returned bid section.",
        responsibility:"The records owner applies current reviewer permissions before releasing supplier bid passages."
      },
      benchmark: {
        values:["Find missed terms","Recall benchmark","trec_eval","Omitted clauses","Reference sections","Review lead"],
        action:"Compare the returned sections with a reviewed set of relevant passages, including sections excluded by the filter.",
        probe:"Which relevant clauses in the reference set are absent from the returned sections?",
        record:"Keep the reviewed reference passages beside the retrieved and excluded section list.",
        responsibility:"The review lead identifies relevant clauses missed by retrieval or excluded by the filter."
      },
      rules: {
        values:["Fetch known bid","Exact lookup","PostgreSQL","Submission ID","Bid record","Bid coordinator"],
        action:"Retrieve a known supplier submission directly by its identifier.",
        probe:"Does the submission ID retrieve the intended supplier’s bid and revision?",
        record:"Retain the supplier submission ID and the bid revision returned by exact lookup.",
        responsibility:"The bid coordinator verifies that the identifier opens the intended supplier submission."
      }
    },
    'task/lead': {
      access: {
        values:["Decide eligibility","Approval workflow","Camunda","Decision authority","Decision record","Buyer"],
        action:"The buyer weighs ambiguous commitments and records the eligibility decision.",
        probe:"Does the recorded eligibility decision identify the buyer authorized to make it?",
        record:"Keep the buyer’s eligibility decision with the bid, amended terms and decision authority.",
        responsibility:"The buyer weighs ambiguous supplier commitments and records the eligibility decision personally."
      },
      retrieval: {
        values:["Gather bid evidence","Document search","Elasticsearch","Check amended terms","Bid passages","Procurement analyst"],
        action:"Gather the bid passages and amended terms the buyer needs to assess commitments.",
        probe:"Do the gathered passages include the supplier’s response and the applicable amended terms?",
        record:"Inspect the supplier’s bid passages alongside the amended service requirement and its date.",
        responsibility:"The procurement analyst gathers the evidence the buyer needs to assess the commitment."
      },
      draft: {
        values:["Compare promises","Clause comparison","Claude API","Amended hours","Bid and addendum","Sourcing lead"],
        action:"Present the supplier’s proposed hours beside the amended requirement with source citations. Flag an absent weekend commitment for the buyer to verify.",
        probe:"Do the quoted support hours match the bid and the amended requirement, including weekend coverage?",
        record:"Keep the proposed support hours and amended requirement side by side with citations.",
        responsibility:"The sourcing lead checks the comparison and flags an absent weekend commitment for buyer review."
      },
      handoff: {
        values:["Send open terms","Case assignment","Jira","Buyer authority","Clarification log","Lead buyer"],
        action:"Send the buyer the exact clause and the open question about weekend coverage. Keep the supplier’s wording intact.",
        probe:"Does the clarification reach the authorized buyer with the supplier’s exact wording?",
        record:"Retain the supplier’s exact clause and the weekend coverage question in the clarification log.",
        responsibility:"The lead buyer receives the unresolved wording and considers the next authorized clarification."
      }
    },
    'task/audit': {
      rules: {
        values:["Trace bid result","Rules and lookup","Drools","Hours required","Decision record","Buyer"],
        action:"Record the published criterion and supplier evidence behind each proposed pass or fail.",
        probe:"Does the decision record show the hours required and the supplier evidence used for the proposed result?",
        record:"Keep the published hours criterion, supplier evidence and proposed result in the decision record.",
        responsibility:"The buyer traces each proposed eligibility result to the criterion and the bid evidence."
      },
      harness: {
        values:["Test criterion edge","Evaluation harness","pytest","Hours at cutoff","Expected outcomes","Test owner"],
        action:"Replay boundary cases against independently expected eligibility results.",
        probe:"Do bids just below, at and above the required hours produce the expected outcomes?",
        record:"Retain boundary bid fixtures and the independently expected outcomes for required support hours.",
        responsibility:"The test owner replays the cutoff cases and examines any unexpected eligibility result."
      },
      retrieval: {
        values:["Find published test","Document search","Elasticsearch","Amendment date","Published criteria","Procurement lead"],
        action:"Retrieve the criterion and applicable amendment for the bid under review.",
        probe:"Was the published criterion amended before the bid under review was evaluated?",
        record:"Inspect the published criterion and amendment dates for the bid under review.",
        responsibility:"The procurement lead retrieves the applicable requirements and checks their amendment history."
      },
      labor: {
        values:["Plan buyer review","Human review","Excel","Check review hours","Review estimate","Review lead"],
        action:"Estimate buyer time for ambiguous evidence and disputed results.",
        probe:"Are enough buyer hours available to review ambiguous evidence and disputed results?",
        record:"Keep the estimate of ambiguous bids, review time per bid and available buyer hours.",
        responsibility:"The review lead plans enough buyer time to investigate disputed and unclear evidence."
      }
    }
  },
  infrastructure: {
    'data/combine': {
      flow: {
        values:["Align the signals","Trace correlation","OpenTelemetry","Revision identity","Trace and build ID","On-call engineer"],
        action:"Match slow requests to service versions and deploy times before attributing a timeout to a release.",
        probe:"Do the trace and build ID identify the revision running when the timeout occurred?",
        record:"Keep the trace, build ID and deployment timestamp associated with each slow request.",
        responsibility:"The on-call engineer aligns timeouts with running revisions before considering a release as cause."
      },
      retrieval: {
        values:["Find slow requests","Log search","Elasticsearch","Time window","Matching log lines","Service engineer"],
        action:"Find timeouts for the same endpoint in the old and new versions during a shared window.",
        probe:"Do the old and new revision logs cover the same endpoint and time window?",
        record:"Retain matching log lines with endpoint, revision and the shared investigation time window.",
        responsibility:"The service engineer finds comparable timeouts for the old and new service versions."
      },
      draft: {
        values:["Draft the timeline","Grounded summary","Claude API","Event order","Cited log excerpts","Incident scribe"],
        action:"Link each proposed event to an observed timestamp and mark the cause as an open question.",
        probe:"Does each timeline event link to its observed timestamp without presenting an unverified cause as fact?",
        record:"Keep each proposed timeline event linked to a dated log excerpt or trace.",
        responsibility:"The incident scribe checks event order and leaves unverified causes as open questions."
      },
      isolate: {
        values:["Restrict trace data","Access control","Open Policy Agent","Sensitive fields","Access policy","Telemetry owner"],
        action:"Check the responder’s access before including restricted attributes in an incident report.",
        probe:"Is the responder authorized to include each sensitive trace attribute in the incident report?",
        record:"Inspect the responder’s permissions and the sensitive attributes proposed for the incident report.",
        responsibility:"The telemetry owner checks access before restricted trace fields enter the shared report."
      }
    },
    'scale/protect': {
      flow: {
        values:["Bound the queries","Worker pool","Celery","Queue starvation","Worker utilization","Service owner"],
        action:"Set per-incident concurrency limits and reserve worker capacity for other investigations. Test that scheduling enforces both.",
        probe:"When one incident fills its allowance, can other investigations still obtain worker capacity?",
        record:"Keep worker utilization and queue measurements for each incident during the contention test.",
        responsibility:"The service owner checks that per-incident limits leave worker capacity for other investigations."
      },
      tools: {
        values:["Set caller quotas","Rate limiting","Envoy","Request bursts","Throttle events","Platform engineer"],
        action:"Test how bursts from one caller affect the next responder’s ability to retrieve a trace.",
        probe:"During one caller’s burst, can the next responder retrieve a trace without excessive delay?",
        record:"Retain throttle events and request timings for the bursting caller and subsequent responder.",
        responsibility:"The platform engineer tests whether caller quotas preserve access for another investigation."
      },
      durable: {
        values:["Resume the search","Durable workflow","Temporal","Repeated queries","Saved query state","On-call engineer"],
        action:"Resume the pending trace search from a recorded step and reconcile completed queries after a restart.",
        probe:"After a worker restart, does the saved query state distinguish completed searches from pending ones?",
        record:"Keep saved query state and completion records from before and after the restart.",
        responsibility:"The on-call engineer resumes pending work and reconciles searches that may already have completed."
      },
      benchmark: {
        values:["Replay the surge","Load testing","Grafana k6","Wait per team","Load test results","Reliability lead"],
        action:"Replay the same surge and compare wait times across teams alongside total completed searches.",
        probe:"Under the same surge, how long does each team wait and how many searches complete?",
        record:"Retain per-team wait times and completed search counts from the same surge replay.",
        responsibility:"The reliability lead compares investigation delays across teams as well as overall throughput."
      }
    },
    'access/approve': {
      access: {
        values:["Authorize rollback","Approval gate","GitHub Environments","Safe target","Approved revision","Incident commander"],
        action:"Confirm that the prior application version can read the current data before authorizing the rollback.",
        probe:"Can the proposed rollback version read the current data without an incompatible migration?",
        record:"Keep the proposed rollback revision, data compatibility evidence and approval decision together.",
        responsibility:"The incident commander checks the recovery target and authorizes the rollback when appropriate."
      },
      durable: {
        values:["Keep the target","Durable workflow","Temporal","New deployment","Rollback proposal","Release lead"],
        action:"When a newer deployment has started, ask the responder to reassess the pending rollback.",
        probe:"If a newer deployment starts while approval is pending, is the rollback target reassessed?",
        record:"Retain the pending rollback proposal alongside any newer deployment started during review.",
        responsibility:"The release lead asks the responder to reassess the target when deployment state changes."
      },
      isolate: {
        values:["Limit the scope","Role-based access","Kubernetes RBAC","Target namespace","Permission review","Platform engineer"],
        action:"Check that the operator can change the intended workload in the affected namespace.",
        probe:"Does the operator’s permission cover the intended workload and namespace?",
        record:"Inspect the operator’s role bindings for the affected namespace and intended workload.",
        responsibility:"The platform engineer verifies that the operator’s permissions cover the proposed change."
      },
      handoff: {
        values:["Verify recovery","Incident handoff","Grafana","Timeout recovery","Service metrics","On-call engineer"],
        action:"After rollback, compare user-visible timeouts with the baseline and record who will follow up.",
        probe:"After rollback, have user-visible timeouts returned toward the agreed baseline?",
        record:"Keep post-rollback service metrics, baseline timeouts and the named follow-up owner.",
        responsibility:"The on-call engineer compares recovery signals with the baseline and records outstanding follow-up."
      }
    },
    'access/preview': {
      durable: {
        values:["Preview the canary","Traffic splitting","Argo Rollouts","Exposed traffic","Proposed weights","Release engineer"],
        action:"Preview which requests would reach the canary and how traffic would return to the stable release.",
        probe:"Which requests would move to the canary and how would they return to the stable release?",
        record:"Keep the proposed traffic weights and stable return path with the canary preview.",
        responsibility:"The release engineer checks which requests would move and how to restore stable traffic."
      },
      access: {
        values:["Verify authority","Access review","Kubernetes RBAC","Canary permission","Access decision","Platform owner"],
        action:"Check which operator can change the canary and which resources that permission covers.",
        probe:"Can the named operator change the canary without broader unintended resource access?",
        record:"Inspect the operator’s canary permissions and the resources covered by each role binding.",
        responsibility:"The platform owner verifies who may change the canary and the scope of access."
      },
      rules: {
        values:["Define a stop rule","Threshold policy","Prometheus","Sparse traffic","Error rate and count","Service owner"],
        action:"Check the request count alongside the error rate before deciding whether the canary has enough evidence to continue.",
        probe:"Are there enough requests to interpret the observed error rate against the stop rule?",
        record:"Keep the request count and error rate with the agreed canary stop threshold.",
        responsibility:"The service owner checks whether the sample supports a decision to continue or pause."
      },
      harness: {
        values:["Rehearse recovery","Recovery testing","Grafana k6","Stable traffic","Recovery run","On-call engineer"],
        action:"Rehearse a return to the stable version in a test environment and measure timeouts after traffic shifts back.",
        probe:"After a test shift back to stable traffic, how long do timeouts persist?",
        record:"Retain the recovery test timings and timeout measurements after traffic returns to stable.",
        responsibility:"The on-call engineer rehearses the reversal and inspects service behavior after the traffic shift."
      }
    }
  },
}
