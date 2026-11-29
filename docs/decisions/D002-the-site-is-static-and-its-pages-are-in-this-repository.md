# D2. The site is static, and its pages are in this repository

Status: Decided.

The maintainer decided on 2026-11-30 that the site is static files, built
from this repository, and that people edit its pages with Sveltia CMS, which
commits to GitHub.

## What this means

- Every page is a file in `src/content/docs/`. A change to a page is a commit.
- The editor runs in the browser at `/admin/`. It reads and writes this
  repository through the API of GitHub, and a save is a commit to `main`.
  It needs no server of its own. `scripts/prepare.mjs` makes it from `cms/`.
- The build makes plain files. Any static host serves them. D10 names the
  host.

## Why

A static site has nothing to run or patch, and it costs nothing to host. A
page in the repository is reviewed like code, and an agent can change it like
code. `xo/usql-site` works this way.
