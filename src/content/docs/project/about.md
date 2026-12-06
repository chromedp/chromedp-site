---
title: About chromedp
description: The repositories of the project, where to ask, the license, and the versions that this site documents.
sidebar:
  order: 1
---

chromedp is a Go package that drives Chrome and other browsers over the
[Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/),
with no external dependencies.

## The repositories

| Repository | What it holds |
| --- | --- |
| [chromedp/chromedp](https://github.com/chromedp/chromedp) | the package |
| [chromedp/cdproto](https://github.com/chromedp/cdproto) | the commands, events and types of the protocol, as Go code |
| [chromedp/examples](https://github.com/chromedp/examples) | larger programs, each for one task |
| [chromedp/docker-headless-shell](https://github.com/chromedp/docker-headless-shell) | the container image of a small Chrome |
| [chromedp/chromedp-site](https://github.com/chromedp/chromedp-site) | this site |

The API reference is on
[pkg.go.dev](https://pkg.go.dev/github.com/chromedp/chromedp).

## Ask and report

Ask questions and report bugs in the
[discussions of chromedp](https://github.com/chromedp/chromedp/discussions).
Give a short program that shows the problem.

Report the problems of the container image chromedp/headless-shell there too.
Its repository takes no issues or pull requests. See
[Run Chrome in a container](/guides/remote-browser/#run-chrome-in-a-container).

## The versions of this site

The tutorials use the versions of chromedp and cdproto that the file
[go.mod](https://github.com/chromedp/chromedp-site/blob/main/go.mod) of this
site names. A test runs every tutorial in Chrome with them.

## License

chromedp is released under the
[MIT license](https://github.com/chromedp/chromedp/blob/main/LICENSE).
