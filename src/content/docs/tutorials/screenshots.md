---
title: Screenshots and PDFs
description: Take a screenshot of one element and of the whole page, and print the page to a PDF file.
sidebar:
  order: 2
---

This program takes a screenshot of a card on the page and of the whole page,
prints the page to a PDF file, and writes the three files to a folder in the
temporary directory of the system.

::recording[Screenshots and PDFs]{name="screenshots"}

## The program

::program{name="screenshots"}

## How it works

- `chromedp.EmulateViewport` sets the size of the viewport, so that the
  screenshots have the same size on every computer.
- `chromedp.Screenshot` takes a PNG image of the first element that the
  selector finds.
- `chromedp.FullScreenshot` takes an image of the whole page, also the part
  below the viewport. A quality of 100 gives PNG, and less gives JPEG.
- `chromedp.PrintToPDF` prints the page as the print dialog of Chrome does.
  With no option, it prints on Letter paper, in portrait. The `PDF` options,
  such as the size of the paper, change that. See the
  [documentation of PrintToPDF](https://pkg.go.dev/github.com/chromedp/chromedp#PrintToPDF).

The recording does not show the files. The program prints their names and
sizes.
