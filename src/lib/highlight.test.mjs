// Tests of src/lib/highlight.mjs. They run highlight/, so they need Go. Run
// them with node --test "src/lib/*.test.mjs".
import assert from "node:assert/strict";
import { test } from "node:test";
import { codeHTML, collect, key, write } from "./highlight.mjs";

test("the key of a text is the key of highlight/main.go", () => {
  // TestKey of highlight/main_test.go checks the same key.
  assert.equal(key("x := 1"), "27bdb0baa67b88ff4aeebdb78a76e3d8dd39e5c2d30960f630d88a3feab841e8");
  assert.equal(key("x := 1\n\n"), key("x := 1"));
});

test("a colored block of Go has no newline and no blank line", () => {
  write();
  const texts = collect();
  assert.ok(texts.length > 0);
  for (const text of texts) {
    const html = codeHTML(text, "run.go");
    assert.ok(html, "highlight.json holds each Go text of the site");
    // Markdown ends a block of raw HTML at a blank line.
    assert.doesNotMatch(html, /\n/);
  }
});

test("a text that highlight.json does not hold has no block", () => {
  assert.equal(codeHTML("package nothere // " + Math.random()), undefined);
});
