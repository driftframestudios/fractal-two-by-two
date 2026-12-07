# GoDaddy visitor sandbox

Serve the public release at the root of `https://driftframestudio.com/`. Keep the [site identity and learning routes](research/site-identity.md) available independently of the database. The hosted release gives each visitor an optional, browser-scoped scenario workspace for 24 hours from creation. The catalog and learning pages remain bundled and readable. The visitor can save an accepted scenario, reload it, compare against a baseline, and reset the workspace. The server can support the same API on any compatible Node/MySQL host. GoDaddy Airo Node.js hosting is the first receiving environment.

## Ownership and protocol

Use the reviewed GoDaddy Node/pnpm coordinate when it fits the receiving app. Run a production Vite build and a Node entry that serves the app, real static HTML learning pages, and server-only GraphQL Yoga with `mysql2`. Listen on the injected `PORT`. Verify the actual hosted Node and MySQL versions, privileges, database name, TLS/network configuration, and the artifact limit during delivery. The upstream MySQL 8.4 proof qualifies that repository's local fixture. Target-host acceptance establishes this app's engine compatibility.

Bundle the versioned catalog and rates as read-only input. In MySQL, keep an additive InnoDB migration marker, sandbox owner with expiry, accepted scenario/baseline snapshots with revision, and command receipts. Begin with one accepted scenario and optional baseline per sandbox. Bound payload size, rule depth, retained workspaces, histories and receipts with explicit indexes and quota responses. Use `utf8mb4` for admitted text and query through parameterized, scoped access. Test structural schema and indexes on the actual receiving engine. Timestamp comparisons use server-owned UTC instants and a consistent boundary of `now >= expiresAt`.

Use a generated opaque 256-bit browser token with a stored SHA-256 verifier and normalized origin binding. Production issues a `__Host-` cookie with Secure, HttpOnly, SameSite=Strict, Path=/ and absolute expiry. HTTP loopback uses a distinct development cookie. Match trusted request origin and effective deployment host, including port where applicable. Apply same-origin JSON POST, a named app header, a finite persisted operation set, request limits and no-store responses. Keep credentials, tokens and internal diagnostics outside exports, URLs, browser storage and user-visible history. A persona changes the viewpoint. Possession of the cookie grants access to the sandbox. A shared browser profile can expose the same workspace to its next user.

Keep Start, Status, Load, Save, and Reset finite and named. Lock the workspace row for accepted commands and reset. Within one transaction, check scope and expiry under the lock, replay an identical command ID and canonical fingerprint when applicable, validate an expected revision for a new command, and write the accepted projection and receipt together. A different intent with the same ID receives a conflict. A receipt arriving after a newer accepted revision acknowledges the prior write while the client keeps the newer projection. An uncertain response retains draft and command identity for identical retry. Size the shared request and decoded state budgets to include the operation envelope.

At the 24-hour boundary, access expires even if rows still exist. Bounded cleanup runs on admission and can run through an operational cleanup route with independent retention evidence. Choose the cleanup cadence and associated retention statement before publication. Start can reuse a valid workspace but preserves its original expiry. Reset removes the workspace and scoped children and clears the cookie. Installation unavailable, expired, rejected, and ambiguous responses need distinct recovery. Keep the draft usable for retry or explicit local export when hosted storage is unavailable. Durable success requires an accepted server receipt.

Share links carry selected public-safe scenario values and catalog/rate versions. They open a new local reading or a visitor-chosen import into the recipient's sandbox. Workspace identity, private input, and the cookie stay with their current owner. If URL size exceeds the admitted envelope, use the versioned exported scenario format.

## Install, verify, and recover

Produce separate committed-source setup and ordinary ZIPs from one accepted revision, with manifest and checksum. The setup route owns explicit migration using its authorized database account, a migration lock, marker validation and resumable recovery for a known partial installation. Account for MySQL DDL implicit commits. Ordinary startup builds and serves against the attached schema. Keep the app runtime's privileges limited to the DML and reads its owned tables need. Verify preview/publish origin isolation against the actual host configuration even when they share a database.

Use a disposable MySQL schema for transactions, HTTP for cookie and origin behavior, and the receiving host for deployment. Choose the observation that can reveal the fault. Cover exact expiry with an injected clock, two-browser isolation, duplicate and uncertain writes, a stale concurrent write, rollback between projection and receipt, restart, reset, cleanup independently of access, retention after ordinary redeploy, and recovery from an interrupted setup. Hosted evidence records the revision, artifact digest, engine and normalized result. Previous ordinary ZIP and compatible schema provide application rollback. A schema restore or cleanup uses its own procedure and authorized operator.

See [Maintainer runbook](maintainer-runbook.md) for the source precedents and receiving checks.

## Run the production receiver

Use the pinned Node and npm in the [README](../README.md#run-the-site). Run `npm ci`, `npm run build` and `npm start`. The server reads `PORT` from the host. Set `HOST=127.0.0.1` for local checks. Public HTML and assets stay available when the workspace database is unavailable.

Set `APP_ORIGIN` to the exact HTTPS origin served to visitors. Preview and publication each use their own configured origin, including an explicit port where applicable. The receiver checks the incoming Host and Origin headers. Supply `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD`. Use `DB_TLS=required` when the host provides a verified TLS connection and set `DB_CA` if its certificate needs a private CA. Local disposable databases can use `DB_TLS=disabled`.

The database owner grants the setup identity DDL privileges for the selected schema. The setup artifact uses `DB_SETUP_USER` and `DB_SETUP_PASSWORD`. Grant the ordinary app identity SELECT on `adjustable_workspace_schema`, SELECT, INSERT, UPDATE and DELETE on `adjustable_workspaces`, and SELECT and INSERT on `adjustable_workspace_receipts`. InnoDB removes scoped receipts when it removes their workspace. Apply the grant through the receiving database account or its operator console.

The browser sends one JSON POST to `/api/workspace` with `X-Adjustable-Workspace: 1`. It names Start, Status, Load, Save or Reset. Save supplies a command ID, expected workspace revision and exported scenario. A save uses the accepted decision and its assumptions. Pending commands are available for an identical retry while the current app is open. An earlier receipt reports its own accepted revision and the current server revision.

Access ends exactly 24 hours after creation. Start sweeps at most 100 expired workspaces. The operator can run `node server/cleanup.mjs` with the ordinary connection settings to sweep another batch. Record the actual cleanup cadence before making any claim about when expired rows are removed.

The [Workspace database proof](../.github/workflows/database-proof.yml) exercises the production HTTP API against an ephemeral MySQL 8.4 service. It provisions a limited runtime identity and observes setup resumption, cookie scope, lost replies, conflicting IDs, stale edits, a rolled-back receipt write, restart, expiry, cleanup and reset. Real hosting remains an operator check.

## Package the private release

Use an accepted tracked revision and a new output directory. The command reads Git source and writes two ZIPs, a manifest with each archive's source files and commands, and SHA-256 checksums.

```sh
node tools/package-host.mjs /path/to/new-release-directory REVISION
shasum -a 256 -c SHA256SUMS
```

Run the checksum command inside the output directory. Keep the manifest and checksums with the two ZIPs. Use the setup ZIP when an operator installs the matching workspace schema. Remove setup credentials from hosting after setup. Use the ordinary ZIP for ongoing deployment and rollback. The ordinary archive builds the client and runs the receiver with the host's `PORT`. It exposes the revision and workspace schema at `/release.json`.

To verify a release with an initialized disposable database, run the **Workspace database proof** workflow with the previous compatible revision. The proof extracts both ordinary packages and the setup package, builds each using the production dependencies, then boots the setup artifact. It saves a decision before the ordinary redeploy and reads it from the same workspace afterward. It opens a shared decision on the new build, follows the learning and image links and reopens the saved decision again after rolling back the application.

On GoDaddy, compare `/release.json` against the manifest, open a representative shared decision and inspect its assets and learning link. Save a scenario before an ordinary redeploy and reopen it afterward from the same browser. Record the actual engine, granted schema access, artifact digest, setup result and receiving observations for the operator. Keep the previous compatible ordinary ZIP accessible. Restore earlier application source first if a release needs rollback. A database restore uses its own operator decision.
