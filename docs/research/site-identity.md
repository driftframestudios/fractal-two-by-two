# Adjustable 2×2 on the web

Use **Adjustable 2×2** on the cube. The tab title **Adjustable 2×2 for AI decisions | Driftframe Studios** adds the subject and studio. Lead the social card with the question “Where would AI help, and who would check its work?” The site lives at the singular domain `driftframestudio.com`. Keep the plural studio credit.

**Flexible 2×2** suggests a range of uses. **AI Decision Cube** identifies the subject and object first. **AI Choices** fits a smaller display but gives less help predicting what moves. Try asking a first-time visitor what they expect to adjust and how they would explain the use of the cube to a colleague. See the [other naming directions](registry-and-language.md#display-names).

## Source and release

The Life Sciences [site record](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/.figma/make/site.json) and [HTML build](https://github.com/driftframestudios/source-of-truth-life-sciences/blob/fc86666d8a4b01e0624b3231aa42546632b8fa95/vite.figma.config.ts#L146-L211) keep the public origin, canonical URL, description, crawl policy and preview together. Its preview uses a supplied screenshot. Here a local browser composes the [sharing image](../../study/adjustable-2x2-preview.png) from the working face. The [four-shape icon](../../study/icon.svg) keeps the same silhouette in a browser tab.

- Edit the [site record](../../study/identity.mjs) or [technical catalog](../../study/methods.mjs). Run `node tools/prepare-identity.mjs` from the root. Commit the updated HTML and plain-text discovery file. Each initial response carries its canonical address, description, icon links, Open Graph image dimensions and alternative text, and a large card for link previews.
- To refresh the image and PNG icons, start the local server in the [README](../../README.md). Run `node tools/render-preview.mjs` in a development environment with Playwright Test and Chromium. The optional first argument is the local study URL. `PLAYWRIGHT_MODULE` can point to the installed module and `CHROME_PATH` can select a browser executable. The deployed pages require neither dependency.
- The production mount maps the contents of `study/` to the web root. The learning page resolves at `/learn.html`. Serve `/robots.txt`, `/llms.txt`, the fonts, icon files and preview with their actual media types. Keep staging private. Scenario and workspace details stay out of the public image, source HTML and discovery files.
- After a release, inspect both returned documents and fetch the image and icons from the published origin. Verify the crop at card size and the mark at tab size. A crawler can cache a prior preview. Change the image URL when it needs a distinct revision.

The [Open Graph protocol](https://ogp.me/) describes structured image metadata. [HTML icon selection](https://html.spec.whatwg.org/multipage/links.html#rel-icon) and [Google’s favicon guidance](https://developers.google.com/search/docs/appearance/favicon-in-search) inform the scalable mark, 48-pixel PNG and stable discoverable paths. The study also ships a 180-pixel touch icon.
