# D7. The table of the examples is generated

Status: Proposed.

The page of the examples shows the programs of `chromedp/examples`. A list
that a person copies goes stale. So `cmd/gen` reads the module at the version
of `src/data/examples-version`, takes the first sentence of the doc comment
of each program, and writes `src/data/generated/examples.json`. The
directive `::examples` shows it. The examples repository makes its own README
table from the same sentences.
