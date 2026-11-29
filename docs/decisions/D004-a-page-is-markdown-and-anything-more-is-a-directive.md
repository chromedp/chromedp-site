# D4. A page is Markdown, and anything more is a directive

Status: Decided.

The maintainer decided on 2026-11-30 that a page is a `.md` file, as in
`xo/usql-site`. A page imports no component, because the editor cannot open
MDX. Anything that is more than Markdown is a leaf directive on a line of its
own: `::recording`, `::program` and `::examples`.

`src/lib/directives.mjs` turns each directive into the content of the page,
and into the Markdown of the twin of the page (D9). The editor has a form for
each directive in `cms/editor.js`. A new directive needs both in one change.
`TestEveryPageIsMarkdown` fails on a page that is not `.md`.
