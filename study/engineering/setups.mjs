// Teams can replace the example assumptions with their own volumes, costs and staffing.
export const setups = {
  "custody": {
    "id": "custody",
    "name": "Institutional finance",
    "owner": "Fund controller",
    "q": "Did the custodian apply the right fee schedule?",
    "unit": "invoices",
    "work": "Invoices checked",
    "service": "Data and reconciliation",
    "policy": "Invoice control",
    "a": {
      "n": 200,
      "share": 25,
      "pace": 2,
      "price": 120,
      "funded": 20,
      "setup": 4000,
      "train": 1000,
      "svc": 400
    },
    "steps": [
      {
        "pair": "data",
        "outcome": "brief",
        "why": "Assemble the signed mandate, amendments and valuation records for the closed billing period."
      },
      {
        "pair": "retrieval",
        "outcome": "filter",
        "why": "Restrict the search to this fund and billing period. Include every amendment that could change the rate."
      }
    ],
    "variants": [
      {
        "name": "Check exceptions",
        "step": {
          "pair": "task",
          "outcome": "audit",
          "why": "The fee follows a rule. An analyst traces disputed charges through the tiers and dates that determined the bill."
        },
        "change": {},
        "all": false
      },
      {
        "name": "Approve each bill",
        "step": {
          "pair": "access",
          "outcome": "approve",
          "why": "Payment now requires a controller’s sign-off on every invoice. The pilot includes time to check each bill."
        },
        "change": {
          "share": 100
        },
        "all": true
      }
    ],
    "singular": "invoice",
    "checkpoint": "Can the controller trace disputed charges to the signed terms and billing period?"
  },
  "claims": {
    "id": "claims",
    "name": "Actuarial and insurance",
    "owner": "Claims review lead",
    "q": "Which open claims warrant an actuarial review?",
    "unit": "claim files",
    "work": "Files examined",
    "service": "Scoring and data",
    "policy": "How files enter the queue",
    "a": {
      "n": 2000,
      "share": 10,
      "pace": 4,
      "price": 120,
      "funded": 40,
      "setup": 6000,
      "train": 1500,
      "svc": 550
    },
    "steps": [
      {
        "pair": "data",
        "outcome": "brief",
        "why": "Freeze the payment history and outstanding case reserves as they stood at the quarter end."
      },
      {
        "pair": "eval",
        "outcome": "trace",
        "why": "After the next quarter closes, compare the flagged files and missed cost increases against the outcome definition."
      }
    ],
    "variants": [
      {
        "name": "Actuary selects",
        "step": {
          "pair": "task",
          "outcome": "lead",
          "why": "A risk ranking helps an actuary choose which files warrant investigation. The claims team retains authority over reserves."
        },
        "change": {},
        "all": false
      },
      {
        "name": "Fixed trigger",
        "step": {
          "pair": "task",
          "outcome": "rules",
          "why": "An agreed change in incurred cost flags a file. Keep the same queue estimate until a replay shows how many claims meet the rule."
        },
        "change": {},
        "all": false
      }
    ],
    "singular": "claim file",
    "checkpoint": "Do reviewed outcomes show which material increases the queue missed?"
  },
  "receipts": {
    "id": "receipts",
    "name": "Freight operations",
    "owner": "Freight operations lead",
    "q": "Which shipment matches this delivery receipt?",
    "unit": "receipts",
    "work": "Receipts checked",
    "service": "OCR and matching",
    "policy": "What happens after a match?",
    "a": {
      "n": 12000,
      "share": 15,
      "pace": 30,
      "price": 60,
      "funded": 48,
      "setup": 2400,
      "train": 600,
      "svc": 480
    },
    "steps": [
      {
        "pair": "data",
        "outcome": "combine",
        "why": "Read the shipment ID from the scan. Compare it with current dispatch records, the carrier and the delivery date."
      },
      {
        "pair": "retrieval",
        "outcome": "filter",
        "why": "Search eligible shipments for this carrier and date. Keep close candidates when the scan leaves a digit unclear."
      }
    ],
    "variants": [
      {
        "name": "Update dispatch",
        "step": {
          "pair": "workload",
          "outcome": "route",
          "why": "At this volume, dispatchers check uncertain matches against the original scan. Clear matches follow the dispatch rules."
        },
        "change": {},
        "all": false
      },
      {
        "name": "Release payment",
        "step": {
          "pair": "access",
          "outcome": "approve",
          "why": "A match now releases payment. This pilot requires a person to check and authorize every match."
        },
        "change": {
          "share": 100
        },
        "all": true
      }
    ],
    "singular": "receipt",
    "checkpoint": "Can dispatchers resolve unclear matches from the original receipt?"
  },
  "knowledge": {
    "id": "knowledge",
    "name": "Enterprise search",
    "owner": "Travel policy owner",
    "q": "Which travel policy applied on the booking date?",
    "unit": "policy queries",
    "work": "Answers checked",
    "service": "Search and indexing",
    "policy": "What must the reviewer find?",
    "a": {
      "n": 6000,
      "share": 10,
      "pace": 16,
      "price": 75,
      "funded": 32,
      "setup": 3200,
      "train": 800,
      "svc": 360
    },
    "steps": [
      {
        "pair": "data",
        "outcome": "brief",
        "why": "Bring together the signed policy, its effective dates and the regional amendments in force when the employee booked."
      },
      {
        "pair": "governance",
        "outcome": "scope",
        "why": "Check the reader’s access to each source today, separately from the date that determines which rule applies."
      }
    ],
    "variants": [
      {
        "name": "Governing clause",
        "step": {
          "pair": "retrieval",
          "outcome": "cite",
          "why": "Filter by booking date and location. Rank the applicable clauses and check the cited passage against the claim."
        },
        "change": {},
        "all": false
      },
      {
        "name": "All exceptions",
        "step": {
          "pair": "retrieval",
          "outcome": "filter",
          "why": "A missed exception could change the answer. Check coverage against the applicable set. The reviewer now checks for missing exceptions as well as incorrect citations."
        },
        "change": {
          "pace": 8
        },
        "all": false
      }
    ],
    "singular": "policy query",
    "checkpoint": "Can reviewers verify the applicable clause and its effective date?"
  },
  "software": {
    "id": "software",
    "name": "Software delivery",
    "owner": "Repository maintainer",
    "q": "Did the agent fix the bug without breaking existing behavior?",
    "unit": "patches",
    "work": "Patches checked",
    "service": "CI and test environments",
    "policy": "Scope of the patch",
    "a": {
      "n": 160,
      "share": 100,
      "pace": 2,
      "price": 100,
      "funded": 56,
      "setup": 2500,
      "train": 500,
      "svc": 500
    },
    "steps": [
      {
        "pair": "eval",
        "outcome": "stage",
        "why": "Reproduce the failure on the original revision and check the fix independently. Hold the release if a critical regression remains."
      },
      {
        "pair": "access",
        "outcome": "approve",
        "why": "A maintainer approves the specific change after reviewing its permissions, tests and effect on users."
      }
    ],
    "variants": [
      {
        "name": "One component",
        "step": {
          "pair": "delivery",
          "outcome": "reviewChange",
          "why": "Automated checks run first. A maintainer inspects the result and confirms that the patch fixes the reported behavior."
        },
        "change": {},
        "all": true
      },
      {
        "name": "Shared interface",
        "step": {
          "pair": "delivery",
          "outcome": "join",
          "why": "Two services depend on the changed interface. The maintainer checks compatibility and recovery across both."
        },
        "change": {
          "pace": 1
        },
        "all": true
      }
    ],
    "singular": "patch",
    "checkpoint": "Can the maintainer reproduce the issue and review the changed behavior?"
  },
  "manufacturing": {
    "id": "manufacturing",
    "name": "Manufacturing quality",
    "owner": "Quality engineer",
    "q": "Which parts need a closer look before they leave the line?",
    "unit": "parts",
    "work": "Parts inspected",
    "service": "Cameras and inference",
    "policy": "How are flagged parts checked?",
    "a": {
      "n": 30000,
      "share": 4,
      "pace": 20,
      "price": 65,
      "funded": 50,
      "setup": 7500,
      "train": 1500,
      "svc": 900
    },
    "steps": [
      {
        "pair": "model",
        "outcome": "reserve",
        "why": "Each part needs a decision while the line is moving. Compare the proposed inference capacity with the measured peak arrival rate."
      },
      {
        "pair": "eval",
        "outcome": "trace",
        "why": "Compare flags and misses with an independent inspection by production lot. Keep every camera view of a part together."
      }
    ],
    "variants": [
      {
        "name": "Inspect by hand",
        "step": {
          "pair": "workload",
          "outcome": "route",
          "why": "A trained inspector examines suspect surfaces. Price each physical part once, even when several images flag it."
        },
        "change": {},
        "all": false
      },
      {
        "name": "Use a gauge",
        "step": {
          "pair": "workload",
          "outcome": "automate",
          "why": "A gauge may speed up the check. Include the gauge in setup costs, validate it for the task and measure its pace on the line."
        },
        "change": {
          "pace": 40,
          "setup": 10500
        },
        "all": false
      }
    ],
    "singular": "part",
    "checkpoint": "Do independent inspections show which defects the process missed?"
  },
  "service": {
    "id": "service",
    "name": "Customer service",
    "owner": "Customer service lead",
    "q": "Who should take the missing-order case next?",
    "unit": "requests",
    "work": "Handovers checked",
    "service": "Routing and case history",
    "policy": "Who receives the handover?",
    "a": {
      "n": 10000,
      "share": 12,
      "pace": 15,
      "price": 50,
      "funded": 64,
      "setup": 1800,
      "train": 600,
      "svc": 400
    },
    "steps": [
      {
        "pair": "governance",
        "outcome": "scope",
        "why": "Limit access to the customer’s case and the relevant order. Check the receiving team’s permissions."
      },
      {
        "pair": "data",
        "outcome": "combine",
        "why": "Combine the phone notes, chat history and current order status. Preserve the actions already taken."
      }
    ],
    "variants": [
      {
        "name": "Internal queue",
        "step": {
          "pair": "access",
          "outcome": "preview",
          "why": "A representative can correct a proposed route. Check uncertain handovers against queue hours and specialist availability."
        },
        "change": {},
        "all": false
      },
      {
        "name": "External partner",
        "step": {
          "pair": "access",
          "outcome": "approve",
          "why": "Sharing a case outside the organization is difficult to reverse. The pilot requires approval before each handover."
        },
        "change": {
          "share": 100
        },
        "all": true
      }
    ],
    "singular": "request",
    "checkpoint": "Can the receiving team access the relevant case and correct the route?"
  },
  "procurement": {
    "id": "procurement",
    "name": "Procurement",
    "owner": "Procurement lead",
    "q": "Which bids meet the amended requirements?",
    "unit": "bids",
    "work": "Bids examined",
    "service": "Document processing",
    "policy": "What determines eligibility?",
    "a": {
      "n": 30,
      "share": 100,
      "pace": 1,
      "price": 100,
      "funded": 24,
      "setup": 2000,
      "train": 1000,
      "svc": 250
    },
    "steps": [
      {
        "pair": "governance",
        "outcome": "isolate",
        "why": "Keep supplier submissions separate. Treat the text in each bid as unverified material and restrict who can inspect it."
      },
      {
        "pair": "retrieval",
        "outcome": "filter",
        "why": "Collect the relevant bid sections for each amended requirement. Keep omissions visible for the buyer."
      }
    ],
    "variants": [
      {
        "name": "Buyer judgment",
        "step": {
          "pair": "task",
          "outcome": "lead",
          "why": "The buyer weighs ambiguous commitments against the amended service terms. A person records the eligibility decision."
        },
        "change": {},
        "all": true
      },
      {
        "name": "Published tests",
        "step": {
          "pair": "task",
          "outcome": "audit",
          "why": "Trace each pass or fail to a published criterion and the supplier’s evidence. Check ambiguous evidence with the buyer."
        },
        "change": {
          "pace": 2
        },
        "all": true
      }
    ],
    "singular": "bid",
    "checkpoint": "Can the buyer trace each eligibility decision to the amended requirements?"
  },
  "infrastructure": {
    "id": "infrastructure",
    "name": "Infrastructure",
    "owner": "Incident commander",
    "q": "Should the on-call team roll back the release?",
    "unit": "incidents",
    "work": "Incidents examined",
    "service": "Telemetry and tracing",
    "policy": "Scope of recovery",
    "a": {
      "n": 24,
      "share": 100,
      "pace": 2,
      "price": 130,
      "funded": 10,
      "setup": 3000,
      "train": 1200,
      "svc": 600
    },
    "steps": [
      {
        "pair": "data",
        "outcome": "combine",
        "why": "Align traces, errors and deployment events by running revision. Compare the affected requests with a healthy group."
      },
      {
        "pair": "scale",
        "outcome": "protect",
        "why": "Bound the concurrent queries each incident can start so one investigation leaves capacity for the others."
      }
    ],
    "variants": [
      {
        "name": "Full rollback",
        "step": {
          "pair": "access",
          "outcome": "approve",
          "why": "A responder verifies the recovery procedure and approves the rollback. Estimate investigation time separately from outage losses."
        },
        "change": {},
        "all": true
      },
      {
        "name": "Isolated canary",
        "step": {
          "pair": "access",
          "outcome": "preview",
          "why": "The change affects one reversible test group. Preview the edit and verify the way back. The investigation still takes time."
        },
        "change": {},
        "all": true
      }
    ],
    "singular": "incident",
    "checkpoint": "Can the responder verify recovery and check the service afterward?"
  }
}
