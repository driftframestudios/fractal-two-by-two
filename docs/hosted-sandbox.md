# GoDaddy visitor workspace

The two ZIPs use the MySQL account GoDaddy supplies to the application. The [managed database](https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/examples.md#managed-mysql) is shared by Preview and Publish. Each browser workspace belongs to the origin where the visitor started it.

## Install, verify, and recover

1. In the existing Node.js Hosting app, check that **Database** shows the intended MySQL database. Keep the platform settings. GoDaddy supplies the database connection and the listening port.
2. For an initial installation, use **Upload New Code** to deploy the **setup ZIP** to Preview. Wait for **Workspace schema is ready** and the listening message in **Runtime Logs**. The setup entry creates or verifies the tables and starts the app. It can safely verify a completed installation again.
3. Open the Preview URL in its own tab. Choose a recognizable decision. In **Rules and sharing → Save for this browser**, select **Start browser workspace**, then **Save current decision**. Keep this browser profile.
4. Upload the matching **ordinary ZIP** to the same app. Open the Preview root again in a new tab, then use **Open saved decision** to confirm that the choice returns. Publish the ordinary build. Use ordinary ZIPs for future updates on the same schema.

If an older setup log asks for a separate database user, replace that ZIP with the current setup build. Remove any manually added installation credentials and any obsolete origin override. Keep GoDaddy's injected values. If setup stops, read the first setup error in the private log. A missing setting points to the database attachment. A schema mismatch needs inspection before retrying. Preserve existing records.

For [#24](https://github.com/driftframestudios/fractal-two-by-two/issues/24), record the observed setup and save/reload result, available engine information, expiry and cleanup behavior. Check the published site with a fresh workspace. Preview and published cookies have separate scopes.

For [#25](https://github.com/driftframestudios/fractal-two-by-two/issues/25), compare `/release.json` with the manifest. Open a copied view in another browser, check the expected choice and `/learn.html`, then confirm a saved decision survives an ordinary redeploy on the same origin. Record the revision, checksum and result. Exercise application rollback in a controlled slot with a compatible ordinary ZIP, then restore the current ordinary build. Version 0.1.0 needs its explicit `APP_ORIGIN` for stored workspaces. Application rollback leaves the database in place.

## When a tool opens on only one hostname

Save any unfinished edits. Reload the affected address with the browser cache bypassed. A browser can hold different responses for `www` and the bare domain. Keep using the original hostname to access its saved workspace.

If the page shows an older heading or a missing script, compare the page’s `data-tool-module` and `data-guide-module` with the entries for `../src/production/tools.tsx` and `guide.mjs` in `/bundle-manifest.json` on that hostname. Check `/release.json` against the uploaded ZIP. The hosting layer can extend [browser cache lifetimes](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/set-browser-ttl/). The build gives changed scripts and styles [new URLs](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching#cache_busting), and the release check compares the two ZIP builds for reused URLs with different contents.

## Run the production receiver

Use the [pinned Node and npm versions](../README.md#run-the-site). Run `npm ci`, `npm run build` and `npm start`. For a local check, set `HOST=127.0.0.1`. Hosting supplies `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD`. Public pages remain available when storage is offline. For a connection that requires verified TLS, set `DB_TLS=required`. Supply `DB_CA` if the provider requires a private certificate authority.

The server matches the HTTPS browser origin to the request Host, including its port, and checks same-origin fetch metadata when supplied. HTTP is reserved for loopback development. A host that needs a single fixed origin can set `APP_ORIGIN` to that exact HTTPS origin. The standalone GoDaddy deployment needs no manual origin setting.

## Ownership and protocol

Choosing the setup ZIP authorizes installation. The installer takes a MySQL advisory lock, checks the InnoDB tables, indexes and receipt ownership, then records the schema version. The ordinary ZIP omits the installer. This follows the [Life Sciences workspace handoff](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/docs/visitor-workspaces.md#deployment-and-evidence).

The browser sends a bounded JSON POST to `/api/workspace` with `X-Adjustable-Workspace: 1`. GraphQL Yoga accepts named Start, Status, Load, Save and Reset operations. The server stores a SHA-256 verifier of a random 256-bit token bound to the origin. The HTTPS cookie uses `Secure`, `HttpOnly`, `SameSite=Strict` and `Path=/`. The browser profile holds access to its workspace. [View links](view-links.md) carry the accepted choice independently of that identity.

A save checks ownership and expiry under a row lock, recognizes an earlier command by ID and intent, then checks the expected revision for a new command. The accepted scenario and receipt commit together. If a response is lost, retry the same save while the app is open. Export the decision to keep a local copy.

Access ends 24 hours after creation. Start removes up to 100 expired workspaces. An operator with shell access can run `node server/cleanup.mjs` to sweep another batch. The deletion time depends on when cleanup runs. Reset removes the workspace, cascades to its receipts and clears the cookie.

## Package the private release

Run `node tools/package-host.mjs NEW_OUTPUT_DIRECTORY REVISION` from the repository. In the new directory, run `shasum -a 256 -c SHA256SUMS`. Keep the manifest and checksums with their ZIPs.

The [Workspace database proof](../.github/workflows/database-proof.yml) exercises installation, retries, rollback of a failed save, restart, origin isolation, expiry, cleanup and reset on disposable MySQL. To check a release, run that workflow with a compatible earlier revision. It extracts and builds both current ZIPs, saves during setup, reads through ordinary redeployment and rollback, then restores the current build. The [maintainer runbook](maintainer-runbook.md) covers the other production checks.
