# Keep the current frontend tools

Use the native CSS picker and the pinned Vite 6 build for ordinary changes. Run `npm run dev` to work locally, then run `npm run build` to verify the production output. Follow the [hosting guide](../hosted-sandbox.md#install-verify-and-recover) when preparing a GoDaddy ZIP.

The December 9, 2026 comparison used revision `294d658`, Node 22.23.5 and npm 10.9.9 on one arm64 macOS machine. It addressed [#118](https://github.com/driftframestudios/fractal-two-by-two/issues/118) and [#120](https://github.com/driftframestudios/fractal-two-by-two/issues/120). [Raw samples and picker observations](../performance/frontend-tooling-2026-12-09.json) record each run.

## Keep native CSS for the scenario picker

The Tailwind 4.3.5 pilot used theme and utility layers with explicit source detection for `FieldGuide.tsx`. It reused the design tokens already set on the guide and left the base styles in place. Both implementations passed keyboard activation, selected state, focus visibility, label wrapping and forced-colors checks. Phone-width WebKit returned focus to the scenario summary after a choice. Desktop Chromium kept focus on the chosen card.

The same realistic edit changed the icon gap from 8 to 12 px and the end padding from 20 to 24 px for the selected scenario in both layouts. Native CSS changed one shared selector. The pilot changed the two utilities on one shared label. Both preserved the inactive state and reused the same tokens. The pilot added 163 compressed bytes to the lazy panel stylesheet. This edit gave the team little maintenance benefit from adding a compiler and its configuration.

Tailwind v4 documents a core browser floor that includes Safari 16.4, Chromium 111 and Firefox 128. The trials used current Chromium and WebKit. Any adoption that changes the support floor needs a browser decision as well as a CSS decision. Revisit when multiple components need the same variants and a representative edit can demonstrate less duplication. [Tailwind browser support](https://tailwindcss.com/docs/compatibility#browser-support) · [Theme and utility imports](https://tailwindcss.com/docs/preflight)

## Keep Vite 6 and Rollup for this release

Vite 8.4.2 with Rolldown 1.4.0 built on the pinned GoDaddy Node version. The candidate set the same build targets resolved by Vite 6 and added the explicit `.ts` suffix to the guide-assets import. Vite 8 otherwise uses a newer default target. The experiment kept the existing chunk configuration. [Vite 8 migration guide](https://vite.dev/guide/migration)

| Measurement | Vite 6.4.6 / Rollup 4.70.0 | Tailwind pilot on Vite 6 | Vite 8.4.2 / Rolldown 1.4.0 |
| --- | ---: | ---: | ---: |
| Dev process to first transformed app module, median | 128 ms | — | 153 ms |
| `npm run build`, median | 740 ms | — | 350 ms |
| Opening HTML, gzip | 19,374 B | 19,371 B | 21,143 B |
| Lazy FieldPanel CSS, gzip | 1,783 B | 1,946 B | 1,885 B |
| Shared guide to hit-testable **Show on cube**, median | 1,155 ms | 1,154 ms | 1,197 ms |

The browser median stayed inside the 2,400 ms shared-guide budget in this local test. The extracted ordinary ZIP passed the existing Chrome suite, the opening matrix with scripts disabled, the cost receipt and guide retry after a failed stylesheet. The initial shared guide fetched only the requested scenario. The HTML tool and guide entries matched the manifest. Shared script and stylesheet URLs retained identical bytes across builds. The trial used the local Node receiver. The GoDaddy slot and managed database were outside the experiment.

Rolldown saved about 390 ms per production build. The first dev module took 25 ms longer, the compressed opening document grew by 1,769 bytes and the shared guide took 42 ms longer at the median. For this repository, the subsecond build saving leaves little reason to change the delivery pipeline now. Revisit if build time becomes a recurring cost or the supported toolchain requires an upgrade.

## Repeat the comparison

1. Start with separate checkouts of the same source revision and keep the lockfiles for each build. Use exact dependency versions. Compare the Tailwind pilot independently from the bundler trial.
2. In the Tailwind checkout, add the Vite plugin and import the theme and explicitly scoped utilities into the lazy guide. Move the picker container layout, label spacing and selected label color into utilities. Keep the picker semantics, existing button styles and native controls. Change the selected label gap and inset together in both implementations.
3. In the Rolldown checkout, pin the effective Vite 6 target list `es2020, edge88, firefox78, chrome87, safari14`. Build and package that exact revision with `node tools/package-host.mjs`. Install with `npm ci --omit=dev` and run the normal production Node entry from the extracted ZIP.
4. Alternate the tool builds across seven rounds. Time the forced dev server start through the first transformed app module response and the full production build separately. The dev measure ends before browser rendering. For the shared guide use seven fresh Chrome contexts per build with the [phone profile](../performance/README.md#repeat-the-study), gzip and a local receiver. Capture the first frame where the **Show on cube** button can receive a hit. Keep simulated timings separate from live hosting results.
