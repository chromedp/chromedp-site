---
title: Read the console
description: Read the console messages and the uncaught errors of a page, in the order that the page makes them.
sidebar:
  order: 3
---

This program loads a page, clicks a button that logs to the console and then
throws an error, and prints each message until the page logs `done`.

::recording[Read the console]{name="console"}

## The program

::program{name="console"}

## How it works

`chromedp.Console` subscribes to the console of the page and returns an
iterator. The subscription starts when `Console` returns, so the program
calls it before it loads the page, and no message is lost.

The `for` loop reads the messages in the order that the page makes them. A
message has a type, such as `log`, `warning` or `exception`, and the text
that the console of Chrome shows. A `break` ends the subscription.

`chromedp.Events` subscribes to one event of the protocol in the same way,
such as `network.ResponseReceived`. `chromedp.Listen` calls a function for
each event of every type, in the order that Chrome sends them. See the
[documentation of chromedp](https://pkg.go.dev/github.com/chromedp/chromedp#Listen).
