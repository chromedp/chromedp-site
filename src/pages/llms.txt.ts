// llms.txt: the index of the site for agents, with a link to the Markdown
// twin of each page. See https://llmstxt.org and src/lib/twins.ts.
import type { APIRoute } from "astro";
import { groups, pages, twinPath } from "../lib/twins";

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL("https://chromedp.dev");
  const all = await pages();
  const lines = [
    "# chromedp",
    "",
    "> chromedp is a Go package that drives Chrome and other browsers over the Chrome DevTools Protocol, with no external dependencies. This site teaches it with runnable programs and recordings of each step.",
    "",
    "Each link below is the Markdown of a page. Each tutorial holds a complete program and its expected output. The API reference is at https://pkg.go.dev/github.com/chromedp/chromedp. /llms-full.txt holds every page in one file.",
  ];
  for (const [label, dir] of groups) {
    const inGroup = all.filter((p) => p.id.startsWith(dir + "/"));
    if (inGroup.length === 0) continue;
    lines.push("", `## ${label}`, "");
    for (const p of inGroup) {
      const desc = p.data.description ? `: ${p.data.description}` : "";
      lines.push(`- [${p.data.title}](${new URL(twinPath(p), base)})${desc}`);
    }
  }
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
