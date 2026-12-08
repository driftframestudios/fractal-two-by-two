# Publish the knowledge base

The application runs on GoDaddy. GitHub Pages serves the articles, images and text downloads. Both use the same repository. Releasing the documentation leaves the Node application and MySQL workspace unchanged.

## Preview a change

From the repository root, use the Node and npm versions in the [developer guide](development.md). Preview the files you are editing, including any new articles. Check the change in the rendered page. Source links in a local preview can point to the last published version while edits are still in progress.

```sh
npm ci --prefix docs/site --ignore-scripts
npm run build --prefix docs/site
python3 -m http.server 4080 --bind 127.0.0.1 --directory .cache/pages
```

Open [the preview](http://127.0.0.1:4080/). Follow a receipt into the developer guide, open an article directly on a narrow screen and change appearance. Check the article source, a screenshot and the full text download.

## Choose what ships

[The article list](site/articles.mjs) sets the navigation order, paths and summaries. Add a Markdown file with a single title and link to it from the [knowledge base](README.md). Use relative paths. The build connects articles to one another and sends other source links to the repository revision. The text edition includes the listed articles and identifies the original file for each.

For new screenshots, run the built app with the bundled example and a clean browser profile. Capture the decision that the caption describes. The current images use a 1280 × 910 viewport at 1.5× pixel density. Encode the capture as WebP with metadata removed, inspect the result and update the [asset list](site/build.mjs). Verify the visible policy and amounts against the example before publication.

When you share a page, its title and summary travel with a [1200 × 630 PNG](images/separated-cube.png). The image shows the opening cube after **Separate**, alongside the words **Developer docs & glossary**. Check the preview, SVG and PNG favicons and Apple touch icon from both the home page and a nested article. Use the published image URL to check the file a social platform can fetch.

## Release the reviewed revision

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) publishes the root of the **docs** branch at [driftframestudios.org](https://driftframestudios.org/). The [Documentation workflow](../.github/workflows/pages.yml) checks the sources on pull requests. The repository owner manages the domain in Settings → Pages.

Fetch both branches and compare the main commit with the approved revision. Use separate worktrees for the clean source and the publication branch. Choose unused directories and a fresh branch name for each release.

```sh
git fetch origin main docs
git rev-parse origin/main
```

Once you confirm the revision, build the site with that commit ID so every article links to its source.

```sh
git worktree add --detach ../pages-source origin/main
cd ../pages-source
npm ci --prefix docs/site --ignore-scripts
DOCS_REVISION=$(git rev-parse HEAD) npm run build --prefix docs/site
git worktree add -b publish/knowledge-base ../pages-release origin/docs
cp -R .cache/pages/. ../pages-release/
git -C ../pages-release status --short
```

Review the changed files in the publication worktree. Keep the existing CNAME, license and repository files. Remove retired generated paths explicitly when an article moves. Check that the article source links point to the approved commit and that the output includes `.nojekyll`. The site uses relative navigation. For a project-path preview, set `PAGES_URL` to the full project URL before building.

Commit the reviewed files on the publication branch and open a pull request **into docs**. Merging that PR starts GitHub’s Pages deployment. Verify the domain root, a direct article address, its images and the text index after the deployment succeeds. Check the source link against the approved revision.

For rollback, revert the publication merge through another reviewed pull request into docs. Verify the earlier article and source revision after Pages publishes it. The application stays on its current release.

[Knowledge base](README.md) · [Maintainer runbook](maintainer-runbook.md)
