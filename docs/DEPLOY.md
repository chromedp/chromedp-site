# Deploy

The site is the folder `dist/` that `pnpm run build` makes. It is plain files,
and any static host serves it.

## The build

```bash
pnpm install --frozen-lockfile
pnpm run build
```

`pnpm run build` runs `scripts/prepare.mjs`, which makes `public/admin/` and
the colors of the Go code (D11), then `astro build`. So the build needs Go
1.27.1 or later, for the module `highlight/`. These variables change it:

| Variable       | What it sets                                                       | Default                                  |
| -------------- | ------------------------------------------------------------------ | ---------------------------------------- |
| `SITE_URL`     | the address of the site, for the sitemap, the twins and `llms.txt` | `https://chromedp.dev`                   |
| `CMS_AUTH_URL` | the service that signs an editor in to GitHub (W2)                 | none, so an editor signs in with a token |

## GitHub Pages

`.github/workflows/site.yml` runs `scripts/precommit.sh` and the test of the
tutorials for every push and pull request. On `main`, it then publishes
`dist/` to GitHub Pages, when the variable `PAGES_ENABLED` of the repository
is `true`.

The site is at `https://chromedp.dev` only (D10):

- `public/CNAME` holds `chromedp.dev`, the custom domain of GitHub Pages.
- The DNS is at Cloudflare. The apex has the four A records and the four
  AAAA records of GitHub Pages, and `www` is a CNAME to
  `chromedp.github.io`. The records are not proxied by Cloudflare.
- GitHub Pages sends `www.chromedp.dev` to `chromedp.dev`, because `www` is a
  CNAME to the Pages host of the organization.
- "Enforce HTTPS" in the settings of Pages sends `http` to `https`. GitHub
  turns it on when the certificate of the domain is ready.

## The editor

The editor is at `/admin/`. A save is a commit to `main`, which starts the
workflow, so the site shows the change a few minutes later.

An editor signs in with a GitHub token that can write to
`chromedp/chromedp-site`: a fine-grained token with "Contents: read and
write" for that repository. "Sign In with GitHub" needs the service of W2.
