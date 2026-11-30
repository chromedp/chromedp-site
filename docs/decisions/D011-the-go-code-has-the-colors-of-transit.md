# D11. The Go code has the colors of transit

Status: Decided.

The maintainer decided on 2026-11-30 that the Go code of the site is colored
with the style `onedark` of `xo/transit`. Transit is a port of tree-sitter to
Go. Its Go grammar has a highlight query, and its module `styles` gives a
color to each capture of the query.

## How it works

- `highlight/` is a program that colors Go text with transit. It is a module
  of its own, because transit needs Go 1.27.1, and the tutorials of the root
  module teach Go 1.25.
- `scripts/prepare.mjs` runs before each build. `src/lib/highlight.mjs`
  collects every Go text of the site: the files of `tutorials/`, the source of
  each recording, and the code blocks of Go of the pages. It runs
  `highlight/` and writes `src/data/generated/highlight.json`, which the
  build makes again and the repository does not hold.
- `::program` and each code block of Go show the colored lines, with a copy
  button of `src/scripts/code.ts`. The player of the recordings shows the
  colored lines of `run.go`.
- A Go text that the file does not hold keeps the colors of Expressive Code,
  so a page that the dev server reloads still builds.

The other code blocks, such as shell commands and output, stay with
Expressive Code, with the theme `one-dark-pro` of Shiki, so that every code
block of the site looks the same. The twins of the pages hold plain
Markdown, with no colors.
