# Decisions

Every decision of this project is a file in this folder, one for each
decision, named by its number and its title. This table is the index. Find
the number here, then open the file.

Each file opens with its status. "Decided" means a maintainer chose it.
"Proposed" means an agent suggested it and no maintainer has confirmed it.
"Open" means nobody has chosen yet. A decision that changes an earlier one
says so in its status, as "Amends D1", and the earlier one says it back, as
"Amended by D3". Read the status before the decision.

A new decision gets the next number and a file of its own, named
`D<nnn>-<title>.md` with the number in three digits. Add its row here.
`TestTheDecisionIndexIsComplete` fails when a decision has no row or a row is
wrong.

| #                                                                                | Decision                                                           | Status   |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------- |
| [D1](D001-every-chromedp-repository-is-set-up-for-coding-agents-the-same-way.md) | Every chromedp repository is set up for coding agents the same way | Decided  |
| [D2](D002-the-site-is-static-and-its-pages-are-in-this-repository.md)            | The site is static, and its pages are in this repository           | Decided  |
| [D3](D003-astro-and-starlight-build-the-site.md)                                 | Astro and Starlight build the site                                 | Decided  |
| [D4](D004-a-page-is-markdown-and-anything-more-is-a-directive.md)                | A page is Markdown, and anything more is a directive               | Decided  |
| [D5](D005-a-program-records-the-tutorials-as-they-drive-chrome.md)               | A program records the tutorials as they drive Chrome               | Proposed |
| [D6](D006-the-pages-load-nothing-from-another-host.md)                           | The pages load nothing from another host                           | Proposed |
| [D7](D007-the-table-of-the-examples-is-generated.md)                             | The table of the examples is generated                             | Proposed |
| [D8](D008-the-recordings-play-in-a-player-of-this-site.md)                       | The recordings play in a player of this site                       | Proposed |
| [D9](D009-every-page-has-a-markdown-twin-for-agents.md)                          | Every page has a Markdown twin for agents                          | Proposed |
| [D10](D010-the-site-is-at-https-chromedp-dev-on-github-pages.md)                 | The site is at https://chromedp.dev on GitHub Pages                | Decided  |
| [D11](D011-the-go-code-has-the-colors-of-transit.md)                             | The Go code has the colors of transit                              | Decided  |
| [D12](D012-the-home-page-shows-the-logo-as-an-animation.md)                      | The home page shows the logo as an animation                       | Decided  |
