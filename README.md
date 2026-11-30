<div align="center">
  <img src="https://raw.githubusercontent.com/chromedp/logo/main/chromedp.svg" alt="chromedp logo" height="120">
</div>

<div align="center">
  <a href="https://chromedp.dev" title="chromedp.dev">chromedp.dev</a> |
  <a href="#run-it" title="Run it">Run it</a> |
  <a href="#for-agents" title="For agents">For agents</a> |
  <a href="#contributing" title="Contributing">Contributing</a> |
  <a href="#license" title="License">License</a>
</div>

<br/>

The site of [chromedp](https://github.com/chromedp/chromedp), at
[chromedp.dev](https://chromedp.dev). It teaches chromedp with tutorials.
Each tutorial is a Go program in `tutorials/`, and a recording shows it while
it drives Chrome: the line of Go, the page, and the messages of the Chrome
DevTools Protocol of each step.

[![Site Build][site-ci-status]][site-ci]
[![Discord Discussion][discord-status]][discord]

The site is static. Astro and Starlight build it, its pages are Markdown
files in `src/content/docs/`, and Sveltia CMS at `/admin/` edits them. GitHub
Pages serves it.

## Run it

You need Node.js 22.23.4 or later, pnpm 12.23.0, Go and Chrome.

```sh
pnpm install
pnpm run dev
```

Run a tutorial with `go run ./tutorials/first-program`.

## For agents

The site gives every page as Markdown for coding agents: `/llms.txt`,
`/llms-full.txt`, and the address of a page with `.md`. An agent that works on
this repository reads [AGENTS.md](AGENTS.md) first.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Ask questions in the
[discussions of chromedp](https://github.com/chromedp/chromedp/discussions).

## License

MIT. See [LICENSE](LICENSE).

[site-ci]: https://github.com/chromedp/chromedp-site/actions/workflows/site.yml "Site Build"
[site-ci-status]: https://github.com/chromedp/chromedp-site/actions/workflows/site.yml/badge.svg "Site Build"
[discord]: https://discord.gg/WDWAgXwJqN "Discord Discussion"
[discord-status]: https://img.shields.io/discord/829150509658013727.svg?label=Discord&logo=Discord&colorB=7289da&style=flat-square "Discord Discussion"
