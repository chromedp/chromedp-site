# D8. The recordings play in a player of this site

Status: Proposed.

`src/scripts/player.ts` plays a recording. It has no dependency. A page shows
the last frame of each recording, with a button. Nothing loads or plays
before a click. The first click loads `timeline.json` and shows the code of
`run.go` with the line of the step marked, the page at that time, and the
protocol messages of the step, with play, pause, the step before, the next
step, a slider and the speed. The keys Space, the left arrow and the right
arrow work when the player has the focus.

The page plays in a browser window that the site draws: the buttons of a
window, a tab with the title of the page, and a bar with its address. The
title and the address are the ones that Chrome reported at that time of the
recording (D5). Only the page in the window is the screencast of Chrome.

The figure also lists the steps as text, for a reader who does not play the
recording, and the twin of the page lists them too (D9). The player says that
it shows a recorded replay, with the pauses of the recorder.
