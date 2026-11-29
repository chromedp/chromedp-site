// The editor components of the site, for the Markdown body of a page. Each
// one turns a directive of the Markdown into a form and back. Each directive
// is one that src/lib/directives.mjs reads. See docs/CONTENT.md.

/** escape returns s with the characters that HTML reads replaced. */
function escape(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const nameField = (label) => ({
  name: "name",
  label,
  widget: "string",
  pattern: ["^[a-z0-9][a-z0-9-]*$", "Use a-z, 0-9 and -"],
});

// ::recording[caption]{name="first-program"}
CMS.registerEditorComponent({
  id: "recording",
  label: "Recording",
  fields: [
    nameField("Recording (a folder of public/recordings, which cmd/record makes)"),
    { name: "caption", label: "Caption", widget: "string", required: false },
  ],
  pattern: /^::recording\[([^\]\n]*)\]\{name="([a-z0-9-]+)"\}$/m,
  fromBlock: (match) => ({ caption: match[1], name: match[2] }),
  toBlock: ({ name, caption }) =>
    `::recording[${(caption ?? "").replaceAll("]", "")}]{name="${name ?? ""}"}`,
  toPreview: ({ name, caption }) =>
    `<p><strong>Recording ${escape(name)}</strong>: ${escape(caption)}</p>`,
});

// ::program{name="first-program"}
CMS.registerEditorComponent({
  id: "program",
  label: "Program of a tutorial",
  fields: [nameField("Tutorial (a folder of tutorials/)")],
  pattern: /^::program\{name="([a-z0-9-]+)"\}$/m,
  fromBlock: (match) => ({ name: match[1] }),
  toBlock: ({ name }) => `::program{name="${name ?? ""}"}`,
  toPreview: ({ name }) =>
    `<p><strong>The files of tutorials/${escape(name)}/ and its output</strong></p>`,
});

// ::examples
CMS.registerEditorComponent({
  id: "examples",
  label: "Table of the examples",
  fields: [],
  pattern: /^::examples$/m,
  fromBlock: () => ({}),
  toBlock: () => "::examples",
  toPreview: () => "<p><strong>The table of the programs of chromedp/examples</strong></p>",
});
