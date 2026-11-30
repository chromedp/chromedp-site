# Content

Every page of the site is a Markdown file in `src/content/docs/`. The folder
of a page is its group in the sidebar, and its file name is its address:
`src/content/docs/tutorials/forms.md` is `https://chromedp.dev/tutorials/forms/`.

## The groups

| Folder                      | Group of the sidebar | Editor collection                  |
| --------------------------- | -------------------- | ---------------------------------- |
| `src/content/docs/index.md` | the home page        | `cms/collections/00-home.yml`      |
| `start/`                    | Get started          | `cms/collections/10-start.yml`     |
| `concepts/`                 | Concepts             | `cms/collections/20-concepts.yml`  |
| `tutorials/`                | Tutorials            | `cms/collections/30-tutorials.yml` |
| `guides/`                   | Guides               | `cms/collections/40-guides.yml`    |
| `project/`                  | Project              | `cms/collections/90-project.yml`   |

To add a group, add four things in one change: the folder, a group in the
`sidebar` of `astro.config.mjs`, a file in `cms/collections/`, and the group
in `groups` of `src/lib/twins.ts`, which orders `llms.txt`.

## The frontmatter

```md
---
title: Fill in a form
description: Type into fields, choose an option, check a box and submit a form.
sidebar:
  order: 1
---
```

`title` is required. `description` is the text that search engines, link
previews and `llms.txt` show. `sidebar.order` sets the place of the page in
its group, from 1. Starlight's schema in `src/content.config.ts` checks the
frontmatter. A new field goes in `src/content.config.ts` and in
`cms/fields/page.yml` in the same change.

## Write a page

- Follow the `simple-english` skill. One task or one topic for each page.
- Start with what the reader gets, then the steps.
- A tutorial page has a recording, the program, and a section "How it works".
  The program comes from `tutorials/`, never from a copy in the page.
- Show a command in a code block with its language, such as `sh` or `go`.
  Leave out the `$` prompt, so that the copy button copies a command that
  runs.
- Name only functions that the version of chromedp in `go.mod` has. Check a
  name with `go doc github.com/chromedp/chromedp <Name>` before you write it.
  A short snippet of Go in a page is not compiled, so compile it in a scratch
  file first.
- Link to another page by its address, such as `/concepts/actions/`. The
  build stops on a link to a page or a heading that does not exist. A link to
  a file of `public/`, to a twin or to `/llms.txt` passes.

## Go code

A code block of Go, and the files that `::program` shows, have the colors of
the style `onedark` of transit (D11). The build colors them, so write the
block as usual, with the language `go`. An optional title names the file:

````md
```go title="main.go"
package main
```
````

The other code blocks keep the colors of Expressive Code.

## Directives

A page holds Markdown, Starlight's asides, and these directives, each on a
line of its own (D4):

| Directive                                      | What it shows                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `::recording[Caption]{name="forms"}`           | the recording `public/recordings/forms/`, with a player (D8)                    |
| `::program{name="forms"}`                      | `run.go`, `main.go` and `page.go` of `tutorials/forms/`, and its `expected.txt` |
| `::examples`                                   | the table of the programs of chromedp/examples (D7)                             |
| `:::note`, `:::tip`, `:::caution`, `:::danger` | Starlight's asides, ended by `:::`                                              |

The build stops on a directive that is wrong, such as a recording that does
not exist. The editor has a form for each directive, under its Insert menu.

## The twins

Each page has a Markdown twin at its address with `.md`, and `/llms.txt`
lists them (D9). The twin replaces each directive with Markdown, so write the
text around a directive so that it reads well without the player.

## Add a tutorial

1. Make `tutorials/<name>/` with `main.go`, `run.go`, `page.go` and
   `page.html`. Copy them from a tutorial that is there. `run` takes the
   context, the writer of the output and the address of the page.
2. Run it with `go run ./tutorials/<name>`.
3. Write `recordings/<name>.yml` and record it. See
   [RECORDING.md](RECORDING.md).
4. Write `src/content/docs/tutorials/<name>.md` with `::recording` and
   `::program`.
