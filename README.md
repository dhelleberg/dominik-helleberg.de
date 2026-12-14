# Dominik Helleberg

A portable Astro site with Markdown articles and notes, a searchable archive, RSS and five recent public Mastodon posts. See the [decision record](docs/decisions.md) and [migration report](docs/migration.md).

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

For direct edits, use `src/content/notes/` or `src/content/posts/` and put uploads in `public/uploads/`. A minimal note looks like this.

```markdown
---
date: 2026-12-14T16:30:00+01:00
---

A short update.
```

## Deployment

This repository can stay local until the design and content are approved. Pushing the code alone does not enable deployment.

1. Use a GitHub repository with main as its default branch. Grant the Pages CMS GitHub App access to this repository. It reads [the configuration](.pages.yml) from its root.
2. For GitHub Pages use a user site or a custom domain serving the domain root. The templates use root-relative links. A project site at /repository/ would require base-path changes. Set Settings → Pages → Source to GitHub Actions.
3. Set the Actions repository variable `SITE_URL` to the final origin for canonical links and RSS. It defaults to https://www.dominik-helleberg.de. Configure the custom domain and DNS separately.
4. Set `PUBLISH_PAGES` to `true` only when ready to publish. Run **Build and publish** manually once. Subsequent pushes to main build, verify, and deploy. An hourly rebuild refreshes Mastodon. [GitHub can pause schedules after 60 days of inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) in a public repository.
5. Keep the old blog domain serving permanent redirects to the matching paths on the new host. Test a dated URL before retiring the old site.

For another static host, leave the variable unset and deploy the contents of dist with the host's own workflow. Schedule rebuilds there to refresh the social feed.

## Browser checks

With Chrome installed and the preview running, use `npm run test:browser`. Set `PREVIEW_URL` when the preview uses another address. The script checks four screen widths, navigation, archive search and the first imported photo article.
