// The Go code of the site, colored by the Go grammar of transit and its style
// onedark (D11). scripts/prepare.mjs calls write before each build: it
// collects every Go text of the site, runs the program highlight/, and writes
// src/data/generated/highlight.json. The directives and the plugin of the code
// blocks of the pages then show the colored lines. A text that the file does
// not hold, such as a page that the dev server reloads, keeps the colors of
// Expressive Code. See docs/CONTENT.md.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// The root of the repository, where the build runs. See directives.mjs.
const root = pathToFileURL(process.cwd() + "/");
const outFile = "src/data/generated/highlight.json";

/** normalize returns a text without its last newlines, as a code block holds it. */
export function normalize(text) {
  return text.replace(/\n+$/, "");
}

/** key returns the key of a text in highlight.json. highlight/main.go computes the same key. */
export function key(text) {
  return createHash("sha256").update(normalize(text)).digest("hex");
}

/** escape returns s with the characters that HTML reads replaced. */
function escape(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** files returns the paths of the files under dir, relative to the root, with the extension. */
function files(dir, ext) {
  const path = fileURLToPath(new URL(dir, root));
  if (!existsSync(path)) return [];
  return readdirSync(path, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(ext))
    .map((f) => join(dir, f));
}

// A fenced code block of Go in a page: three or more backticks or tildes,
// the language go, and the text up to the same fence.
const fenceRE = /^([ \t]*)(`{3,}|~{3,})go\b[^\n]*\n([\s\S]*?)\n\1\2[ \t]*$/gm;

/** collect returns every Go text of the site: the tutorials, the recordings and the code blocks of the pages. */
export function collect() {
  const texts = new Set();
  const read = (f) => readFileSync(fileURLToPath(new URL(f, root)), "utf8");
  for (const f of files("tutorials/", ".go")) {
    if (!f.endsWith("_test.go")) texts.add(normalize(read(f)));
  }
  for (const f of files("public/recordings/", "timeline.json")) {
    texts.add(normalize(JSON.parse(read(f)).source));
  }
  for (const f of files("src/content/docs/", ".md")) {
    for (const [, indent, , body] of read(f).matchAll(fenceRE)) {
      const text = indent === "" ? body : body.replace(new RegExp(`^${indent}`, "gm"), "");
      texts.add(normalize(text));
    }
  }
  return [...texts];
}

/** write runs highlight/ with every Go text of the site, and writes highlight.json. */
export function write() {
  const texts = collect();
  const out = execFileSync("go", ["run", "."], {
    cwd: fileURLToPath(new URL("highlight/", root)),
    input: JSON.stringify(texts),
    env: { ...process.env, GOWORK: "off" },
    maxBuffer: 64 << 20,
  });
  writeFileSync(fileURLToPath(new URL(outFile, root)), out);
  return texts.length;
}

let cache;

/** data returns highlight.json, or undefined when no build has written it. */
function data() {
  if (cache === undefined) {
    const file = new URL(outFile, root);
    cache = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  }
  return cache ?? undefined;
}

/** lines returns the colored lines of a Go text as HTML, or undefined. */
export function lines(text) {
  return data()?.blocks[key(text)];
}

/**
 * codeHTML returns a code block of Go with the colors of transit, or
 * undefined when highlight.json does not hold the text. title is the name of
 * the file, or "". The copy button of src/scripts/code.ts copies the text.
 *
 * The block is HTML of one line, and the newlines of the code are the
 * character reference &#10;. A page holds the block as raw HTML, and
 * Markdown ends a block of HTML at a blank line, so the HTML must have none.
 * The browser shows &#10; in a pre element as a newline.
 */
export function codeHTML(text, title = "") {
  const colored = lines(text);
  if (!colored) return undefined;
  const head =
    title === "" ? "" : `<figcaption class="cdp-code__title">${escape(title)}</figcaption>`;
  return (
    `<figure class="cdp-code${title === "" ? "" : " cdp-code--titled"}">${head}` +
    `<pre class="cdp-code__pre" data-language="go" tabindex="0"><code>${colored.join("&#10;")}</code></pre>` +
    `<button type="button" class="cdp-code__copy" aria-label="Copy the code">Copy</button>` +
    `</figure>`
  );
}
