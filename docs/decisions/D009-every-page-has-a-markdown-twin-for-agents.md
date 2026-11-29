# D9. Every page has a Markdown twin for agents

Status: Proposed.

Coding agents read the site as well as people. For each page,
`src/pages/[...slug].md.ts` serves its Markdown at its address with `.md`,
with each directive replaced by Markdown: the files of a tutorial and its
output, and the steps of a recording. `/llms.txt` lists the twins, in the
form of https://llmstxt.org, and `/llms-full.txt` holds every twin in one
file. Each page links to its twin in its head.

The twins come from the same files as the pages, through
`src/lib/directives.mjs`, so the two never differ. The models that the
maintainer consulted on 2026-11-30 agreed on `llms.txt` and the twins.
Gemini Pro also asked for `llms-full.txt`, and OpenAI Pro said that it can
wait. It costs little, so the site has it.
