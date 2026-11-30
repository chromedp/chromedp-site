# D12. The home page shows the logo as an animation

Status: Decided.

The maintainer decided on 2026-11-30 that the home page shows the logo of
chromedp as a Lottie animation: the gear turns clockwise, and the mark of
Chrome in it turns counterclockwise, at another speed. A click stops it, and
the next click starts it again. It has no controls.

## How it works

- `scripts/logo-lottie.mjs` makes `public/logo.json` from
  `src/assets/logo.svg`, before each build. It reads the shapes of the logo:
  the gear, its hole, the three pieces of the mark and the two circles. So
  the animation is the logo, and a change of the logo changes it. The
  repository does not hold the file.
- The gear turns once in 8 seconds, and the mark once in 12 seconds. The loop
  lasts 24 seconds, 3 turns of the gear and 2 of the mark, so it repeats with
  no jump.
- `src/scripts/logo.ts` plays it with `lottie-web`, the light build that
  draws SVG. The page loads `lottie-web` only when it has the logo, so the
  other pages do not load it. The package is part of the build, so the page
  loads nothing from another host (D6).
- The figure holds the still logo. A reader who asks the system for less
  motion, and a page with no script, show it.
