// Tests of src/lib/directives.mjs, which read the files of the repository:
// the recordings, the tutorials and the table of the examples. Run them with
// node --test "src/lib/*.test.mjs".
import assert from "node:assert/strict";
import { test } from "node:test";
import { expand, programMarkdown, recordingHTML, timeline } from "./directives.mjs";

test("expand replaces each directive with Markdown", () => {
  const md = expand(
    'Intro.\n\n::recording[A caption]{name="first-program"}\n\n::program{name="first-program"}\n\n::examples\n',
    "test"
  );
  assert.doesNotMatch(md, /^::/m);
  assert.match(md, /Recording: A caption/);
  assert.match(md, /````go title="run.go"/);
  assert.match(md, /````text title="Output"/);
  assert.match(md, /\| Program \| What it shows \|/);
});

test("a recording has steps that name lines of run.go", () => {
  const tl = timeline("first-program", "test");
  assert.ok(tl.steps.length > 0);
  const lines = tl.source.split("\n");
  for (const s of tl.steps) {
    assert.equal(lines[s.line - 1].trim(), s.code);
  }
});

test("the figure of a recording escapes its caption", () => {
  const html = recordingHTML("first-program", 'a <b> & "c"', "test");
  assert.match(html, /a &lt;b&gt; &amp; &quot;c&quot;/);
  assert.doesNotMatch(html, /<b>/);
});

test("a wrong directive stops the build", () => {
  assert.throws(() => programMarkdown("no-such-tutorial", "test"), /does not exist/);
  assert.throws(() => timeline("Bad Name", "test"), /name=/);
  assert.throws(
    () => expand('::recording{name="missing"}', "test"),
    /go run .\/cmd\/record missing/
  );
});
