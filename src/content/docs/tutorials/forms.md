---
title: Fill in a form
description: Type into fields, choose an option, check a box and submit a form, then read the answer of the page.
sidebar:
  order: 1
---

This program fills in a sign-up form, submits it, and prints the answer that
the page shows.

::recording[Fill in a form]{name="forms"}

## The program

::program{name="forms"}

## How it works

- `chromedp.SendKeys` types into a field one key at a time, as a person does.
  The page sees each key, so a script that checks the field as the person
  types runs too.
- `chromedp.SetValue` sets the value of a field at once, with no keys. For a
  `select`, the value is the `value` of one of its options.
- `chromedp.Click` checks the checkbox, and then clicks the submit button.
- `chromedp.Text` with `chromedp.NodeVisible` waits until the page shows its
  answer, and reads it.

:::caution
`chromedp.Submit` calls `form.submit()` in the page. It sends the form, but
the browser runs no handler of the `submit` event. This page handles the
form in its `submit` handler, so the program clicks the button instead, as a
person does.
:::
