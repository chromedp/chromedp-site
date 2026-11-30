---
title: chromedp
description: Drive Chrome from Go over the Chrome DevTools Protocol. Tutorials with runnable programs and recordings of each step.
tableOfContents: false
prev: false
next:
  link: /start/install/
  label: Install
hero:
  tagline: Drive Chrome from Go. chromedp talks to the browser over the Chrome DevTools Protocol, with no Node, Selenium or WebDriver.
  image:
    html: '<figure class="cdp-logo" role="img" aria-label="The chromedp logo, a gear that turns around the Chrome logo"><img src="/favicon.svg" alt="" width="200" height="200"></figure>'
  actions:
    - text: Install
      link: /start/install/
      variant: secondary
    - text: Write your first program
      link: /start/first-program/
      icon: right-arrow
      variant: primary
    - text: chromedp on GitHub
      link: https://github.com/chromedp/chromedp
      icon: external
      variant: minimal
---

chromedp is a Go package. It starts Chrome, or connects to a Chrome that runs
already, and drives it: it loads pages, clicks, types, reads the page, takes
screenshots, prints PDFs, and watches or changes the network. Programs use it
to test web sites, to scrape them, and to make images and documents.

Play the recording below. It shows a program while it drives Chrome: the line
of Go that runs, the page at that moment, and the messages of the protocol
that the line sends.

::recording[A first program loads a page, reads it and clicks a button]{name="first-program"}

## Learn chromedp

1. [Install](/start/install/) Go, Chrome and chromedp.
2. Write [your first program](/start/first-program/).
3. Read the [concepts](/concepts/contexts/): contexts, actions and selectors.
4. Follow a tutorial: [fill in a form](/tutorials/forms/), [take screenshots and PDFs](/tutorials/screenshots/), [read the console](/tutorials/console/) or [intercept requests](/tutorials/intercept/).

Every tutorial is a complete program in the
[repository of this site](https://github.com/chromedp/chromedp-site/tree/main/tutorials).
A test runs each one in Chrome and checks its output.

## For coding agents

[/llms.txt](/llms.txt) lists every page as Markdown, and
[/llms-full.txt](/llms-full.txt) holds the whole site in one file. Add `.md`
to the address of a page to get its Markdown, such as
[/start/install.md](/start/install.md). See [For coding agents](/project/agents/).
