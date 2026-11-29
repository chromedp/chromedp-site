---
title: Your first program
description: Start Chrome, load a page, read it, click a button and read the result.
sidebar:
  order: 2
---

This program starts Chrome, loads a page, reads the title and the heading of
the page, clicks a button, and prints the greeting that the click shows.

::recording[Your first program]{name="first-program"}

## The program

The program has three Go files and a page. `run.go` holds the work.
`main.go` starts a web server for the page and the browser, then calls
`run`. `page.go` serves `page.html`, so that the program needs no internet.

::program{name="first-program"}

## How it works

`chromedp.NewContext` makes a context that holds the browser. It does not
start Chrome yet. The first call on the context starts it, and `cancel` stops
it. Always call `cancel`, with `defer`, so that Chrome stops when the program
ends.

Each step is an action:

- `chromedp.Navigate` loads the page and waits until it has loaded.
- `chromedp.Title` returns the title of the page.
- `chromedp.Text` waits for the element that a selector finds, and returns
  its text.
- `chromedp.Click` clicks the element with the mouse, as a person does.

`chromedp.Run` runs one action and returns its value, such as the text.
`chromedp.Do` runs actions that return no value. Both return an error when an
action fails. [Actions](/concepts/actions/) says more.

`chromedp.CSS("h1")` is a selector: it finds the first element that matches
a CSS selector. `chromedp.NodeVisible` makes the query wait until the element
is visible, because the greeting is hidden until the click. See
[Selectors and waiting](/concepts/selectors/).

## Run it

Make a folder with the four files of the tutorial, from the
[repository of this site](https://github.com/chromedp/chromedp-site/tree/main/tutorials/first-program),
and run it:

```sh
go mod init example.com/first-program
go get github.com/chromedp/chromedp@latest
go run .
```
