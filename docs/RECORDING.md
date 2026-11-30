# Recording

A recording is a folder of `public/recordings/`. `cmd/record` makes it from a
tutorial of `tutorials/` and the script of the same name in `recordings/`.
Never edit a recording by hand (D5).

## Make a recording

You need Go and Chrome. Run the script, by its name, in the repository root:

```bash
go run ./cmd/record forms
```

`go run ./cmd/record -all` makes every recording again. For a new tutorial,
add `-write-expected` once, to write the output of the tutorial to its
`expected.txt`. Read that file before you stage it. After that, the recorder
stops when the output is not the file.

Make every recording again after a change of chromedp in `go.mod`, and
review the changes before you stage them.

## Write a script

```yaml
# recordings/forms.yml
title: Fill in a form
```

| Key        | What it sets                               | Default                |
| ---------- | ------------------------------------------ | ---------------------- |
| `title`    | the title of the recording                 | required               |
| `tutorial` | the folder of the tutorial in `tutorials/` | the name of the script |
| `size`     | the size of the page, as `WIDTHxHEIGHT`    | `960x600`              |
| `fps`      | the most frames for each second            | `8`                    |

## A tutorial that records well

- A step is a line of `run.go` that sends commands. Put each action that the
  reader must see on its own line, in its own `chromedp.Run` or `chromedp.Do`.
  Two actions in one call are one step.
- Read the page from `page.html`, served by `handler` in `page.go`. Never
  read a live site.
- Print only what is the same on every computer. A size that depends on the
  fonts, a time or a temporary path changes from run to run.

## What the recorder writes

| File              | What it holds                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `timeline.json`   | the title, the source of `run.go`, the steps, the frames, the title and the address of the tab, the protocol messages of the tab and the output |
| `frames/NNNN.jpg` | the frames of the screencast                                                                                                                    |
| `poster.jpg`      | the last frame, which the page shows before a click                                                                                             |

The recorder stops when the frames have more than 4 MB, when the screencast
sent no frame, and when no line of `run.go` sent a command.
