---
name: async-draft-recovery
description: Investigate delayed workspace loads, interrupted saves, retries, conflicts and expiry. Use when an older response could overwrite a later choice or erase a pending edit.
---

# Recover an interrupted workspace operation

Trace the [workspace panel](../../../src/hosted/HostedWorkspace.tsx), [HTTP handler](../../../server/workspace-http.mjs) and [workspace store](../../../server/workspace-store.mjs). Distinguish the current panel, decision store, browser workspace, submitted snapshot, command ID and expected revision. The panel can close while the request continues.

## Establish what happened

- **Load.** Hold a response, close the panel and select another decision. Deliver the response. The current choice should survive.
- **Uncertain save.** A connection can fail after the server commits. Preserve the submitted snapshot, command ID and expected revision for **Retry the same save**. Check the stored decision or matching receipt before reporting success. A later user edit has its own identity.
- **Conflict or expiry.** Preserve the visitor’s current work. Check the status returned by the server and the recovery offered by the panel. A new workspace requires its own authorization. Keep the 24-hour lifetime tied to creation.

## Exercise competing responses

Use the delayed responses in the [release proof](../../../tools/prove-host-release.mjs). Hold Save A, dismiss the panel, reopen and retry A. Deliver the first reply while the retry is pending, then interrupt the retry. The active panel should still offer the identical request. Repeat with a newer Save B pending when A arrives. Matching the command ID alone misses the reopened A case.

Keep timing experiments in a disposable environment. The browser case controls response order. The [MySQL proof](../../../tests/mysql-workspace-http.mjs) checks what persisted. Report the surviving edit and the evidence for each claim. Use synthetic records and keep cookies, private links and decision contents out of shared logs.
