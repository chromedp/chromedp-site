---
title: Intercept requests
description: Pause the requests of a page with the Fetch domain, block one, and answer another with data of your own.
sidebar:
  order: 4
---

This program loads a page while it blocks the tracker script of the page and
answers the API of the page with a greeting of its own. The server of the
page sends other answers, which the page never sees.

::recording[Intercept requests]{name="intercept"}

## The program

::program{name="intercept"}

## How it works

The `Fetch` domain of the protocol pauses each request that matches a
pattern, until the program answers it. The program:

1. Subscribes to the event `fetch.RequestPaused` with `chromedp.Events`,
   before it turns the domain on, so that no paused request is lost.
2. Turns the domain on with `fetch.Enable`, with a pattern for the API and
   one for the tracker. The page itself matches no pattern, so it loads as
   usual.
3. Answers each paused request in a goroutine of its own. The page waits for
   these answers while the navigation waits for the page, so the answers
   cannot come from the goroutine that navigates.

The handler answers in one of three ways:

| Command | What the page gets |
| --- | --- |
| `fetch.FailRequest` | an error, as if the network blocked the request |
| `fetch.FulfillRequest` | the status, the headers and the body that the program gives |
| `fetch.ContinueRequest` | the answer of the server, as if nothing paused the request |

`chromedp.Poll` waits until the script of the page sets the title to `done`.
Then the program stops the handler and prints the page.
