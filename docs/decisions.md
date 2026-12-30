# Website decisions

Agreed on 14 December 2026. See the [operating guide](../README.md) and [migration report](migration.md).

## Static Astro

The public site must work on an ordinary file host. Astro renders HTML at build time. Reading an article requires no application server, database, or JavaScript. Keep the public output portable and serve it at the root of a domain.

Hugo could run standalone JavaScript demos too. Astro fits the planned Three.js experiments because the templates, build-time integrations and browser components can share TypeScript and npm tooling. The cost is maintaining Node and a lockfile. Use plain CSS and local fonts. Add Three.js only when there is a demo. Keep it in a dedicated route or component and load it on demand. Reserve MDX for articles needing embedded components.

## Pages CMS and Markdown

A phone browser should be enough to publish a note with a photo. [Pages CMS](https://pagescms.org/docs/how-it-works/) writes Markdown and media to GitHub. Its hosted editor needs repository access. The files remain editable locally if that service goes away. A save triggers a build, so publication takes time. Unsaved browser drafts are device-specific.

[EmDash](https://docs.emdashcms.com/concepts/architecture/) would provide a richer editorial workflow and immediate publishing, but its admin and API need a runtime, persistent database and media storage. Operating it separately from a static site would add another deployment and synchronization step.

## One archive, two ways to write

Keep longer articles and short, optionally untitled notes in separate collections. Show them together by date and provide one RSS feed. Only show notes when real notes exist. Preserve historical publication dates, post paths, tags, local images and source URLs from WordPress and Blogger. Keep the importer separate from the build. Publishing must still work when those services disappear.

## Display Mastodon posts only

Read the latest three public original posts by [@_cirrus_](https://mastodon.social/@_cirrus_) at build time and show them below the introduction. Exclude replies, boosts and non-public posts before applying the limit. Do not copy them into the archive, RSS or Git. Render plain text, respect content warnings, and make no requests to Mastodon from visitors' browsers. If fetching fails, retain the profile link. Edits and deletions appear after a refresh.

## Demo links

The About page uses the same first-person voice as the homepage. Its only link in the bio leads to the demo catalog. Hide it while the catalog is empty so the page never points to a missing route.

Keep the ordered list empty until Dominik adds links. The first three entries go on the homepage. A separate catalog holds the full list and stays out of RSS. Links can point to static descriptions, external projects or standalone demos. Loading screenshots only keeps demo scripts off the homepage. The optional draft descriptions reflect the [Pegel-Online listing](https://play.google.com/store/apps/details?id=org.cirrus.mobi.pegel) and the project READMEs linked in the [embedded draft](../src/demo-pages/embedded.md).

On 30 December 2026 the catalog went live with four entries: Pegel-Online, the Nazaré surf simulator, the Wiescheid miniature and the embedded IoT projects, each with a description page in `src/demo-pages/` and a screenshot in `public/uploads/`.

## Deployment defaults

Use GitHub Actions for builds, verification, scheduled feed refreshes, and deployment to webspace over SSH. The verified `dist/` artifact is synchronized by `scripts/deploy.sh` with content-aware `rsync` over SSH; unchanged files are skipped and remote deletions are not performed. GitHub Pages is not used. Publishing is opt-in through `PUBLISH_SCP`: `true` enables pushes and scheduled refreshes, `manual` requires a manual dispatch, and an unset value builds without deploying. Configure the site origin, SSH credentials, and deployment path in Actions. Keep the old blog subdomain pointing at a host that redirects its dated URLs before retiring WordPress. A new hostname alone cannot preserve incoming links.

## Visual direction

The requested design is dark, minimal, clean and technical. Separate content and presentation so changing the design never requires reimporting the posts. Keep the archive browsable with JavaScript off and load fonts from the site itself.

On 17 December 2026 the accent changed to blue (#69b4ff). A Canvas 2D particle field fills the introduction, dimmed behind the text. Particles drift freely until a hovering pointer draws nearby particles into orbit. Moving away lets them disperse. On touch screens the field follows a finger while it stays in contact.

The introduction handles pointer events so the canvas never intercepts links, text selection or scrolling. The animation pauses outside the viewport and in background tabs. Reduced motion keeps the particles still. The static build generates an SVG from the same particle distribution for visitors with JavaScript disabled. No animation library or server is required.

## Build dependencies

The lockfile pins the tested dependency graph. A css-what override updates the copy under Astro's SVG optimizer to 8.1.0. Recheck the override when upgrading Astro and remove it when the optimizer uses a patched version directly.
