// The directives of the pages, and their text for the Markdown twins of the
// pages. A page is Markdown with these leaf directives, each on a line of its
// own (D4):
//
//   ::recording[Caption]{name="first-program"}
//   ::program{name="first-program"}
//   ::examples
//
// ::recording shows the recording public/recordings/<name>/, which
// cmd/record writes. ::program shows the files of the tutorial
// tutorials/<name>/ and its expected output. ::examples shows the table of
// the programs of chromedp/examples, which cmd/gen writes. A wrong directive
// stops the build. The functions of this file give the HTML of the site and
// the Markdown of the twins (src/pages/[...slug].md.ts), so both show the
// same facts. See docs/CONTENT.md.

import { existsSync, readFileSync } from "node:fs";
import { codeHTML, lines as coloredLines } from "./highlight.mjs";
import { pathToFileURL } from "node:url";

// The root of the repository. The build and the tests run there. Vite bundles
// this file for the endpoints of src/pages/, so a path relative to the file
// does not work.
const root = pathToFileURL(process.cwd() + "/");
const nameRE = /^[a-z0-9][a-z0-9-]*$/;

/** The address of the repository on GitHub, for the links to the files. */
export const repoURL = "https://github.com/chromedp/chromedp-site";

/** escape returns s with the characters that HTML reads replaced. */
export function escape(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** checkName throws when name is not the name of a recording or a tutorial. */
function checkName(directive, name, where) {
  if (!nameRE.test(name ?? "")) {
    throw new Error(`${where}: ::${directive} needs name="<name>", with a-z, 0-9 and -`);
  }
}

/**
 * timeline reads public/recordings/<name>/timeline.json, which cmd/record
 * writes.
 */
export function timeline(name, where = "a page") {
  checkName("recording", name, where);
  const file = new URL(`public/recordings/${name}/timeline.json`, root);
  if (!existsSync(file)) {
    throw new Error(
      `${where}: public/recordings/${name}/ does not exist. Run go run ./cmd/record ${name}`
    );
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

/**
 * steps returns the steps of a recording as Markdown list items: the line of
 * run.go and its code. The figure of the site shows the same list, for a
 * reader who does not play the recording.
 */
function stepItems(tl) {
  return tl.steps.map((s) => ({ line: s.line, code: s.code }));
}

// The icons of the bar of the browser window, in a box of 24 by 24.
const winIcons = {
  back: "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z",
  forward: "M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z",
  reload: "M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4z",
  info: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z",
};

/** svg returns an icon of the window as SVG. */
function svg(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${winIcons[name]}"/></svg>`;
}

/** shortURL returns an address as the bar of Chrome shows it, with no http://. */
export function shortURL(url) {
  return url.replace(/^http:\/\//, "").replace(/\/$/, "");
}

/**
 * windowHTML returns a browser window around view: a tab with the title of
 * the page and a bar with its address, as Chrome reported them at the end of
 * the recording. The player changes them as it plays. The window is drawn by
 * the site, and only the page in it is the screencast of Chrome.
 */
function windowHTML(tl, view) {
  const last = tl.pages?.at(-1) ?? { url: "about:blank", title: "about:blank" };
  return (
    `<div class="cdp-win not-content">` +
    `<div class="cdp-win__top">` +
    `<span class="cdp-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>` +
    `<span class="cdp-win__tab"><span class="cdp-win__favicon" aria-hidden="true"></span>` +
    `<span class="cdp-win__title">${escape(last.title || shortURL(last.url))}</span></span>` +
    `</div>` +
    `<div class="cdp-win__nav" aria-hidden="true">` +
    `${svg("back")}${svg("forward")}${svg("reload")}` +
    `<span class="cdp-win__url">${svg("info")}<span class="cdp-win__address">${escape(shortURL(last.url))}</span></span>` +
    `</div>` +
    `<div class="cdp-win__view">${view}</div>` +
    `</div>`
  );
}

/** recordingHTML returns the figure of a recording. src/scripts/player.ts plays it. */
export function recordingHTML(name, caption, where) {
  const tl = timeline(name, where);
  const base = `/recordings/${name}/`;
  const label = caption || tl.title;
  const steps = stepItems(tl)
    .map((s) => `<li><span>line ${s.line}</span> <code>${escape(s.code)}</code></li>`)
    .join("");
  return (
    `<figure class="cdp-rec" data-src="${base}" data-title="${escape(label)}">` +
    `<div class="cdp-rec__stage">` +
    windowHTML(
      tl,
      `<img class="cdp-rec__poster" src="${base}poster.jpg" width="${tl.width}" height="${tl.height}" ` +
        `alt="The page at the end of the recording: ${escape(label)}" loading="lazy" />`
    ) +
    `<button type="button" class="cdp-rec__start" aria-label="Play the recording: ${escape(label)}">` +
    `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>` +
    `Play the recording</button>` +
    `</div>` +
    `<figcaption>${escape(label)}. A recording of <code>${escape(tl.file)}</code> in ${escape(tl.browser)}. ` +
    `Step through it to see the line of Go, the page and the protocol messages of each step.</figcaption>` +
    `<details class="cdp-rec__steps"><summary>The steps of the recording</summary><ol>${steps}</ol></details>` +
    colored(tl.source) +
    `</figure>`
  );
}

/**
 * colored returns the colored lines of run.go for the player, as JSON in a
 * script element, or "" when highlight.json does not hold them. The player
 * then shows the plain text.
 */
function colored(source) {
  const lines = coloredLines(source);
  if (!lines) return "";
  const json = JSON.stringify(lines).replaceAll("<", "\\u003c");
  return `<script type="application/json" class="cdp-rec__lines">${json}</script>`;
}

/** recordingMarkdown returns the text of a recording for a Markdown twin. */
export function recordingMarkdown(name, caption, where) {
  const tl = timeline(name, where);
  const lines = [
    `Recording: ${caption || tl.title}. It shows \`${tl.file}\` while it drives ${tl.browser}. ` +
      `Its frames and protocol messages are in /recordings/${name}/timeline.json. The steps:`,
    "",
  ];
  stepItems(tl).forEach((s, i) => lines.push(`${i + 1}. Line ${s.line}: \`${s.code}\``));
  return lines.join("\n");
}

/** The files of a tutorial that ::program shows, in this order. */
const programFiles = [
  ["run.go", "go"],
  ["main.go", "go"],
  ["page.go", "go"],
];

/**
 * programMarkdown returns the files of the tutorial tutorials/<name>/ and its
 * expected output, as Markdown code blocks. The site and the twins use the
 * same text. The code is read from the files, so a page never holds a copy.
 */
export function programMarkdown(name, where = "a page") {
  checkName("program", name, where);
  const dir = new URL(`tutorials/${name}/`, root);
  if (!existsSync(new URL("main.go", dir))) {
    throw new Error(`${where}: tutorials/${name}/main.go does not exist`);
  }
  const fence = (lang, title, text) =>
    "````" + lang + ` title="${title}"\n` + text.replace(/\n+$/, "") + "\n````";
  const out = [];
  for (const [file, lang] of programFiles) {
    const text = readFileSync(new URL(file, dir), "utf8");
    out.push(fence(lang, file, text));
  }
  const expected = new URL("expected.txt", dir);
  if (!existsSync(expected)) {
    throw new Error(`${where}: tutorials/${name}/expected.txt does not exist`);
  }
  out.push(
    `The page of the program is [page.html](${repoURL}/blob/main/tutorials/${name}/page.html). ` +
      `In a folder with the four files, \`go run .\` prints:`
  );
  out.push(fence("text", "Output", readFileSync(expected, "utf8")));
  return out.join("\n\n");
}

/**
 * programSite returns the files of a tutorial for a page of the site: the Go
 * files as code blocks with the colors of transit, and the rest as Markdown.
 * The twins use programMarkdown, which has the same text.
 */
export function programSite(name, where = "a page") {
  return programMarkdown(name, where).replace(
    /^````go title="([^"]+)"\n([\s\S]*?)\n````$/gm,
    (fence, title, text) => {
      const html = codeHTML(text, title);
      return html ? `\n${html}\n` : fence;
    }
  );
}

/** examples reads src/data/generated/examples.json, which cmd/gen writes. */
export function examples(where = "a page") {
  const file = new URL("src/data/generated/examples.json", root);
  if (!existsSync(file)) {
    throw new Error(
      `${where}: src/data/generated/examples.json does not exist. Run go run ./cmd/gen`
    );
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

/** examplesMarkdown returns the table of the programs of chromedp/examples. */
export function examplesMarkdown(where) {
  const ex = examples(where);
  const rows = ex.programs.map(
    (p) => `| [${p.name}](${p.url}) | ${p.summary.replaceAll("|", "\\|")} |`
  );
  return [
    `The ${ex.programs.length} programs of [chromedp/examples](https://github.com/chromedp/examples) ${ex.version}. ` +
      "Run one with `go run github.com/chromedp/examples/<name>@latest`.",
    "",
    "| Program | What it shows |",
    "| --- | --- |",
    ...rows,
  ].join("\n");
}

/**
 * expand returns the Markdown of a page with each directive replaced by its
 * Markdown, for the twins of the pages and for llms-full.txt.
 */
export function expand(markdown, where) {
  return markdown.replace(
    /^::(recording|program|examples)(?:\[([^\]]*)\])?(?:\{([^}]*)\})?[ \t]*$/gm,
    (_, directive, caption = "", attrs = "") => {
      const name = /name="([^"]*)"/.exec(attrs)?.[1] ?? "";
      switch (directive) {
        case "recording":
          return recordingMarkdown(name, caption, where);
        case "program":
          return programMarkdown(name, where);
        default:
          return examplesMarkdown(where);
      }
    }
  );
}

/**
 * The Satteri plugin of the three directives.
 *
 * @returns {NonNullable<import("@astrojs/markdown-satteri").SatteriProcessorOptions["mdastPlugins"]>[number]}
 */
export function directives() {
  return {
    name: "chromedp-directives",
    leafDirective(node, ctx) {
      const where = ctx.fileURL ? decodeURIComponent(new URL(ctx.fileURL).pathname) : "a page";
      const name = node.attributes?.name ?? "";
      switch (node.name) {
        case "recording":
          return {
            raw: recordingHTML(name, ctx.textContent(node).trim(), where),
            mdxExpressions: false,
          };
        case "program":
          return { raw: programSite(name, where), mdxExpressions: false };
        case "examples":
          return { raw: examplesMarkdown(where), mdxExpressions: false };
      }
    },
    // A code block of Go gets the colors of transit (D11). The other code
    // blocks, and a Go text that highlight.json does not hold, stay with
    // Expressive Code.
    code(node) {
      if (node.lang !== "go") return;
      const title = /title="([^"]*)"/.exec(node.meta ?? "")?.[1] ?? "";
      const html = codeHTML(node.value, title);
      if (html) return { raw: html, mdxExpressions: false };
    },
  };
}
