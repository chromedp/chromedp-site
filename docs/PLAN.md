# Plan

This file is the plan of the pages of the site, and the questions that are
open for the maintainers.

## The pages

The models that the maintainer consulted on 2026-11-30 agreed on a small,
tutorial-based site: start with a program that runs, explain the three
concepts that every program uses, then one tutorial for each common task.

| Group       | Pages                                                                      |
| ----------- | -------------------------------------------------------------------------- |
| Get started | Install, Your first program                                                |
| Concepts    | Contexts and the browser, Actions, Selectors and waiting                   |
| Tutorials   | Fill in a form, Screenshots and PDFs, Read the console, Intercept requests |
| Guides      | Connect to a browser, Troubleshooting, More examples                       |
| Project     | About chromedp, For coding agents                                          |

The site does not copy the API reference. It links to pkg.go.dev.

## Open questions

1. Which tutorials come next? W3 lists the ones that the models named.
2. Should the site show the versions of chromedp in a page that `cmd/gen`
   writes from `go.mod`, as the release notes of `xo/usql-site` do?
