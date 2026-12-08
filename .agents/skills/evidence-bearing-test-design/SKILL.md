---
name: evidence-bearing-test-design
description: Design or review a focused test when a change could give a visitor or operator a plausible but wrong result. Choose an independent expectation and the smallest check that would catch the fault.
---

# Test a result someone relies on

Start with the decision the reader would make from a passing check. Name a realistic implementation mistake that would mislead them. Find the closest existing case in the [test suite](../../../tests/) or the module that owns the behavior.

## Choose the evidence

- Use a pure calculation or store test for amounts, selection identity and recovery. Use a browser when focus, layout, history or the order of requests decides the result. Use the disposable [MySQL check](../../../tests/mysql-workspace-http.mjs) for transaction effects.
- Work out the answer from the policy, a small hand calculation or a known fixture. Give the case inputs that force a difference between the intended and faulty behavior. Two views can agree because both read the same wrong value.
- Extend the existing journey when it already reaches the failure. Keep setup in helpers and the decision visible in the case. Compare rounded estimates at the point a person reads them. Preserve exact identity, permission and expiry checks.

## Example and handoff

A sender changes the hourly rate to $75. A recipient opening the default freight link should see the $60 example rate. A second link with sharing enabled should show $75. Both should still require approval. A check that only finds the payment label would miss the leak.

Run the [payment case](../../../tests/decision-exchange.test.mjs) from the root.

```sh
node --test --test-name-pattern="A payment approval" tests/decision-exchange.test.mjs
```

For a new regression, replay the failing case before the repair or use a disposable copy to introduce the suspected fault. Verify the failure points to the intended consequence. Report the observation, the fault it distinguishes and any part that still needs a different environment.
