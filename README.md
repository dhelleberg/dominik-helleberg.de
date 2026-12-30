# Dominik Helleberg

A portable Astro site with Markdown articles and notes, a searchable archive, RSS and three recent public Mastodon posts. See the [decision record](docs/decisions.md) and [migration report](docs/migration.md).

## Local development

Use Node 24.14 or newer and npm. The Python importer is only for migration.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. To test the static output, run the following.

```sh
npm run check
npm run build
npm run verify
npm run preview
```

The deployable folder is `dist/`. The build can run offline after dependency installation. If Mastodon cannot be reached it shows the profile link alone. Empty notes collection warnings are expected until the first note. Local testing with a photo note and a separate draft confirms that only published entries appear in the archive and RSS.

## Publishing from a phone

1. After connecting the repository, open [Pages CMS](https://app.pagescms.org/) in the browser and bookmark the project on main.
2. Open **Notes**, create an entry, and type the text. Optionally add a photo and its description. The date is prefilled and the filename includes seconds. A title is optional.
3. Save. The GitHub commit starts the workflow. Use **Keep as draft** to leave an entry off the site. Draft files and uploaded photos are still accessible in a public repository and uploads are copied to the public site. Keep sensitive material offline.
4. For longer posts, use **Articles** and add a title. The summary is optional. Do not rename published files if you want to keep their URLs.

For direct edits, use `src/content/notes/` or `src/content/posts/` and put uploads in `public/uploads/`. Keep filenames free of spaces: the site slugifies them with hyphens and `npm run verify` compares the raw filename against the generated URLs. A minimal note looks like this.

```markdown
---
date: 2026-12-14T16:30:00+01:00
---

A short update.
```

Articles can embed a self-hosted video from `public/uploads/` with a plain HTML tag; Markdown passes it through and `.prose video` styles it like an image.

```html
<video src="/uploads/example.mp4" controls playsinline preload="metadata" width="100%"></video>
```

## Adding a demo

Open **Demos** in Pages CMS or edit [the catalog](src/data/demos.json). Add a title, short description, URL and an optional screenshot. Use an external URL such as `https://github.com/dhelleberg` or a path beginning with `/` for a page on this site.

The first three entries in list order appear between Mastodon and Latest writing. The full list is at `/demos/`. Both the navigation link and the section stay hidden while the list is empty.

The catalog carries Pegel-Online, the Nazaré surf simulator, the Wiescheid miniature and the embedded IoT projects. Card previews live in `public/uploads/`; a landscape 16:9 image works best. Compose portrait phone screenshots into a landscape preview first, as with `pegel-online-preview.jpg`.

For a description page on this site, create `src/demo-pages/example.md` and add a catalog entry with the matching URL to generate the page on the next build. The card supplies the page title and optional header image. The Markdown stays out of the published site until linked. Source files are still visible to anyone who can read the repository.

## Deployment

This repository can stay local until the design and content are approved. Pushing the code alone does not enable deployment. GitHub Actions builds and verifies the site on pushes to `main`, when **Build and publish** is dispatched manually, and hourly when automatic publishing is enabled. Deployment synchronizes the verified `dist/` output to webspace with `rsync` over SSH, using content checksums to skip unchanged files. The remote account must have `rsync` installed; remote files are not deleted.

1. Use a GitHub repository with `main` as its default branch. Grant the Pages CMS GitHub App access to this repository. It reads [the configuration](.pages.yml) from its root.
2. Configure a webspace SSH account and a dedicated deployment directory at the domain root. The templates use root-relative links, so the site must be served from the domain root rather than a project subpath. Configure the custom domain and DNS separately.
3. Set the Actions repository variable `SITE_URL` to the final origin for canonical links and RSS. It defaults to https://www.dominik-helleberg.de.
4. Set `PUBLISH_SCP` to `true` to deploy pushes to `main` and scheduled refreshes, or to `manual` to deploy only when the workflow is dispatched manually. Leave it unset to build and verify without deploying; scheduled runs are skipped unless it is `true`. Run **Build and publish** manually once when ready.
5. In the GitHub `webspace` environment, add secrets `SSH_HOST`, `SSH_USER`, `SSH_PASSWORD`, and `DEPLOY_PATH`. `SSH_PORT` is an optional Actions variable and defaults to `22`. The deploy script verifies the pinned IONOS Ed25519 host key before uploading; the current fingerprint is `SHA256:1gx2w8Rtv3wCgi7Jh8myf/KVd72cRQbow03UP8P095Q`. Verify the fingerprint with the provider before deploying or after a key rotation.
6. Keep the old blog domain serving permanent redirects to the matching paths on the new host. Test a dated URL before retiring the old site.

For another static host, leave `PUBLISH_SCP` unset and deploy the contents of `dist/` with the host's own workflow. Schedule rebuilds there to refresh the social feed. [GitHub can pause schedules after 60 days of inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) in a public repository.

## Browser checks

With Chrome installed and the preview running, use `npm run test:browser`. Set `PREVIEW_URL` when the preview uses another address. The script checks four screen widths, navigation, archive search and the first imported photo article.
