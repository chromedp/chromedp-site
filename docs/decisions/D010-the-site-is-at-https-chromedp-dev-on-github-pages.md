# D10. The site is at https://chromedp.dev on GitHub Pages

Status: Decided.

The maintainer decided on 2026-11-30 that GitHub Pages serves the site, at
`https://chromedp.dev` only. `public/CNAME` holds `chromedp.dev`. The DNS of
the domain is at Cloudflare: the apex has the A and AAAA records of GitHub
Pages, and `www` is a CNAME to `chromedp.github.io`. GitHub Pages sends
`www.chromedp.dev` to `chromedp.dev`, and with "Enforce HTTPS" on, it sends
`http` to `https`. See docs/DEPLOY.md.
