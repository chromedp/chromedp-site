# Rules for agents working on chromedp-site

This repository is the site of chromedp, at `https://chromedp.dev`. It is a
static site built with Astro and Starlight. Its pages are Markdown files in
this repository, and people edit them on the site with Sveltia CMS. Its
tutorials are Go programs in `tutorials/`, and its recordings show them while
they drive Chrome. This file holds the rules that an agent can break without
noticing. The reasons are in the documents listed below.

## Standing rules

These hold in every `chromedp` repository, for every coding agent (D1).

1. Stage changes for review. Commit and push only when a maintainer says so.
2. Load the `simple-english` skill before you write any text that a person
   reads: a page of the site, a document, a code comment, an error message or
   a commit message. Follow it for that text.
3. Load the `go-pedantry` skill before you write or review Go code. Follow it
   where it does not conflict with a rule in this file. A rule here wins.

`CLAUDE.md` holds one line that imports this file, so that Claude Code and
every other agent read the same rules. Edit this file, not that one.

## Which document to read

| Task                                                              | Document                                             |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| Writing or changing a page, or adding a tutorial                  | [docs/CONTENT.md](docs/CONTENT.md)                   |
| Making a recording                                                | [docs/RECORDING.md](docs/RECORDING.md)               |
| Building and publishing the site                                  | [docs/DEPLOY.md](docs/DEPLOY.md)                     |
| The plan of the pages, and the questions open for the maintainers | [docs/PLAN.md](docs/PLAN.md)                         |
| Planned work, and how to cite it                                  | [docs/BACKLOG.md](docs/BACKLOG.md)                   |
| Why something is the way it is                                    | [docs/decisions/README.md](docs/decisions/README.md) |
| Setting up, checking a change, and the agent skills               | [CONTRIBUTING.md](CONTRIBUTING.md)                   |
| What the repository is, for a person                              | [README.md](README.md)                               |

A document that is not in this table does not exist. If you find one, either
add a row for it or delete it.

## Hard rules

1. Do not edit generated files. `public/admin/` is made by
   `scripts/prepare.mjs` from `cms/`. A folder of `public/recordings/` is made
   by `cmd/record` from a tutorial and its script in `recordings/`.
   `src/data/generated/examples.json` is made by `cmd/gen` from
   `chromedp/examples`. `src/data/generated/highlight.json` is made by each
   build from the Go code of the site (D11), and `public/logo.json` from
   `src/assets/logo.svg` (D12). Neither is committed. Change the
   source, then make the file again.

2. A page is a `.md` file, never `.mdx`, so that the web editor can open it.
   Anything that is more than Markdown is a directive: `::recording`,
   `::program` or `::examples`. A directive is in `src/lib/directives.mjs`
   and has an editor form in `cms/editor.js`. Add or change both in the same
   change. D4 says why.

3. A page never holds a copy of the code of a tutorial. `::program` reads the
   files of `tutorials/`, and the Markdown twin of the page shows the same
   files (D9).

4. Every program that the site shows must run with the chromedp of `go.mod`.
   A tutorial prints what its `expected.txt` holds, and the test of
   `tutorials/` checks it in Chrome. Check a name of the API with `go doc`
   before you write it in a page, and compile a snippet before you show it.

5. A tutorial drives a page of its own, from `page.html`, and never a live
   site. Its output is the same on every computer: no time, no temporary
   path, and no size that depends on the fonts.

6. A field of a page is in two places: the schema in `src/content.config.ts`
   and the editor fields in `cms/fields/page.yml` or `cms/collections/`.
   Change both in the same change. A new folder of pages also needs a group
   in the sidebar in `astro.config.mjs`, a file in `cms/collections/`, and a
   group in `src/lib/twins.ts`.

7. The pages load nothing from another host: no font, no script, no style,
   no image and no analytics. `scripts/precommit.sh` checks the built pages.
   The web editor at `/admin/` is the one exception. D6 says why.

8. The repository root holds four documents: `README.md`, `AGENTS.md`,
   `CLAUDE.md` and `CONTRIBUTING.md`. Every other document goes under
   `docs/`. See D1.

9. Backlog identifiers are append only. Never reuse a `W` number and never
   renumber one. See the rules at the top of `docs/BACKLOG.md`.

10. The site uses pnpm only. Never run npm or npx in it, and never commit
    `package-lock.json`. Versions are exact (`saveExact` in
    `pnpm-workspace.yaml`), and `pnpm-lock.yaml` is committed.

## Writing

The pages and the documents are written in plain English. Short sentences,
active voice, no semicolons, and no em dashes. State the fact rather than its
importance. Use the words of chromedp: an "action" is what `chromedp.Run` and
`chromedp.Do` run, a "selector" is what an action finds an element with, and
a "command" and an "event" are messages of the protocol.

Do not name a maintainer in a page, a document or a comment. Write "the
maintainer" for a decision that was made, with its date, and "a maintainer"
for a rule or for something still to decide.

## The local check

```bash
bash scripts/precommit.sh
```

It runs gofmt, `go vet`, `go test`, the same for the module `highlight/`, the
tests of `src/lib/`, prettier,
`astro check`, the build, and a check of the built pages, and prints one
verdict on its last line. With `CHROMEDP_SITE_BROWSER_TEST=1`, `go test` also
runs each tutorial in Chrome.

`go.mod` sits next to `node_modules`, which can hold Go files. Name the Go
packages, `./cmd/...`, `./internal/...` and `./tutorials/...`, and never
`./...`. `highlight/` is a module of its own, because transit needs Go 1.27.1.
Run `go` commands for it with `go -C highlight`.

## Sibling repositories

| Repository          | What it holds                                                       |
| ------------------- | ------------------------------------------------------------------- |
| `chromedp/chromedp` | the package that the site documents. `go.mod` pins its release      |
| `chromedp/cdproto`  | the commands, events and types of the protocol                      |
| `chromedp/examples` | the programs that `cmd/gen` lists in the page of the examples       |
| `xo/transit`        | the Go grammar and the style `onedark` that color the Go code (D11) |

Do not change a sibling repository from here. If chromedp must change for a
page, add an item to `docs/BACKLOG.md` here and tell a maintainer.
