---
name: adjustable-release
description: Prepare, verify or publish an Adjustable 2×2 release. Route documentation to GitHub Pages and application changes to the ordinary GoDaddy ZIP. Use for release checks, host handoff and rollback.
---

# Release Adjustable 2×2

Identify the destination and whether the user wants a preview, a package or publication. Follow the user’s authorization for each external action. Keep credentials and private links outside release artifacts.

## Preview a draft

Build the current working files, including new articles and edits. Use the [docs preview](../../../docs/publishing.md#preview-a-change) or the [application preview](../../../README.md#check-a-change). Look for the actual change in the rendered result. Identify uncommitted work as a draft because a commit link only describes committed files. Leave the active checkout in place and stop here for a preview request.

For a release, check the reviewed diff, relevant CI and current remote branch. Use a separate clean checkout of the approved source commit. Confirm the change is present before handing off files.

## Documentation on GitHub Pages

Use the [publication procedure](../../../docs/publishing.md) from a clean checkout of the reviewed main commit. Build with the pinned Node version and documentation lockfile. Set `DOCS_REVISION` to the full source commit so article links identify the release.

- Inspect the changed article, a direct nested route, keyboard and phone navigation, and the corresponding links in `llms.txt` and `llms-full.txt`. Check the [article list](../../../docs/site/articles.mjs) and [build](../../../docs/site/build.mjs) if they disagree.
- Compare the generated tree with a separate worktree based on the latest remote **docs** branch. Copy the reviewed output including `.nojekyll`. Preserve CNAME, license and repository files. Check for retired pages. Resolve unexplained differences before publishing.
- A merge into **docs** publishes the site. For an authorized release, review the exact publication commit, wait for Pages and verify the live content, source revision and downloads on `https://driftframestudios.org/`. For rollback, revert the publication change through review and verify the restored article.

## Application on GoDaddy

Follow the [hosting guide](../../../docs/hosted-sandbox.md#install-verify-and-recover). Run the [application checks](../../../README.md#check-a-change). From the repository root, run `node tools/package-host.mjs NEW_OUTPUT_DIRECTORY REVISION` with a new directory and the accepted full commit ID.

- Verify the [packager](../../../tools/package-host.mjs) manifest and SHA-256 sums. Extract the ordinary ZIP in a clean directory. Install with `npm ci --omit=dev`, run the packaged build and start it on loopback. Compare `/release.json` with the accepted revision and schema. Exercise the affected journey. For loader changes, keep the previous browser cache through the upgrade.
- For an existing compatible workspace, hand the owner the ordinary ZIP, checksum, Preview check and compatible rollback revision. First installation uses the setup ZIP in Preview and a save and reopen check with the matching ordinary ZIP. Keep GoDaddy’s managed database settings.
- The site owner uploads the ZIP. Keep host observations open until someone verifies the deployed revision and changed behavior on the receiving site. Check schema compatibility before proposing a rollback.

For a mixed change, track each destination separately. Report the evidence for the delivered files, the live checks completed and who owns any remaining action.
