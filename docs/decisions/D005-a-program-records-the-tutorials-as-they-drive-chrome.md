# D5. A program records the tutorials as they drive Chrome

Status: Proposed.

The site shows how chromedp drives Chrome with recordings. A recording is made
by `cmd/record` from a tutorial program of `tutorials/`, and never by hand.

## The tutorial is the source

A tutorial is a complete program: `main.go`, `run.go`, `page.go` and
`page.html`. A reader runs it with `go run .`. Its output must be the file
`expected.txt`. The test of `tutorials/` runs each tutorial in Chrome and
checks it, and `cmd/record` checks the output of each recording. So a
tutorial that a page shows always runs.

## How the recorder works

`cmd/record` builds the tutorial with `go run -overlay`. The overlay puts the
`main.go` of `internal/record` in place of the `main.go` of the tutorial, so
the files of the tutorial stay as a reader sees them. The recorder then:

1. Serves the page of the tutorial, starts Chrome, and starts the screencast
   of the page.
2. Calls the func `run` of the tutorial.
3. For each command that chromedp sends, reads the stack of the goroutine
   that waits for the reply, and finds the line of `run.go`. A new line is a
   new step. The tutorial needs no code for the recorder.
4. Pauses before the first command of each step, and before each key, so that
   the screencast shows each step. The pause does not change the program.
5. Writes the frames as JPEG files, the last frame as the poster, and
   `timeline.json` with the steps, the frames and the protocol messages.

A recording has at most 4 MB of frames. A message keeps at most 300 bytes of
its JSON, and the frames of the screencast are not in the log. The log holds
the messages of the tab, and not those of the browser.

The recorder also keeps the title and the address of the tab over time. Chrome
reports a new address with the event `Target.targetInfoChanged`, and no
event for a new title, so the recorder asks for both with
`Target.getTargetInfo` after each frame. These are commands of the browser, so
they are not in the log.

## Why

The models that the maintainer consulted on 2026-11-30, OpenAI Pro, Gemini
Pro and DeepSeek Pro, agreed on a recorded replay. A video cannot show the
code or the messages of a step. A live browser on the site needs a server,
and it is slow and unsafe. A recording made from a tested program cannot show
code that does not work.
