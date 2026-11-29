<p align="center"><img src="https://raw.githubusercontent.com/chromedp/logo/main/chromedp.svg" alt="chromedp logo" width="160"></p>

# chromedp-site

The site of [chromedp](https://github.com/chromedp/chromedp), at
[chromedp.dev](https://chromedp.dev). It teaches chromedp with tutorials.
Each tutorial is a Go program in `tutorials/`, and a recording shows it while
it drives Chrome: the line of Go, the page, and the messages of the Chrome
DevTools Protocol of each step.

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
