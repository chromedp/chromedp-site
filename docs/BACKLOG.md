# chromedp-site backlog

This file records the planned work for the site. Each item names the files
it touches, so that the work can start without finding the context again.

## How to refer to an item

Every item has an identifier of the form `W` followed by a number. Three
rules govern it:

1. Identifiers are append only. A new item takes the next unused number.
2. An identifier is never reused.
3. An identifier is never renumbered.

An item that is finished or abandoned keeps its heading and gains a status
in that heading, as in `## W1. Publish the site at chromedp.dev: Done

Done on 2026-11-30. GitHub Pages serves the site from the workflow
`.github/workflows/site.yml`, with the custom domain `chromedp.dev`, and the
variable `PAGES_ENABLED` is `true`. "Enforce HTTPS" is on, so `http` goes to
`https`, and `www.chromedp.dev` goes to `chromedp.dev`. See
[DEPLOY.md](DEPLOY.md).

## W2. A service to sign editors in with GitHub

Sveltia CMS signs an editor in with a token. "Sign In with GitHub" needs an
OAuth service, such as Sveltia CMS Authenticator on Cloudflare Workers. Its
address goes in `CMS_AUTH_URL` of the workflow. Files: `.github/workflows/site.yml`,
`docs/DEPLOY.md`.

## W3. More tutorials

The tutorials that the models named, each with a program in `tutorials/`, a
script in `recordings/` and a page in `src/content/docs/tutorials/`:

1. Tabs, popups and targets, with `WaitNewTarget` and `WithTargetID`.
2. Iframes, with `FromNode`.
3. Call Go from the page, with `ExposeFunc`.
4. Wait for a condition, with `Poll`.
5. Hide the protocol from the page, with `WithRuntimeDisabled`.

## W4. A browser test of the player

A test that builds the site, serves `dist/`, and opens each page with a
recording in Chrome, as the test of the recordings of `xo/usql-site` does. It
plays each recording, steps with the keys, and checks that the page loads
nothing from another host and logs no error. Files: `test/`, a module of its
own, and `.github/workflows/site.yml`.
