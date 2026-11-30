// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import starlightLinksValidator from "starlight-links-validator";
import { directives } from "./src/lib/directives.mjs";

// SITE_URL is the address that the build is published at.
const site = process.env.SITE_URL ?? "https://chromedp.dev";

export default defineConfig({
  site,
  trailingSlash: "ignore",
  output: "static",
  build: { format: "directory" },
  markdown: { processor: satteri({ mdastPlugins: [directives()] }) },
  integrations: [
    starlight({
      title: "chromedp",
      description:
        "Drive Chrome from Go over the Chrome DevTools Protocol, with tutorials and recordings of each step.",
      logo: { src: "./src/assets/logo.svg" },
      favicon: "/favicon.svg",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/chromedp/chromedp" }],
      editLink: { baseUrl: "https://github.com/chromedp/chromedp-site/edit/main/" },
      customCss: ["./src/styles/site.css"],
      // The Go code has the colors of the style onedark of transit (D11).
      // The other code blocks take the same theme of Shiki, so that every
      // code block looks the same.
      expressiveCode: { themes: ["one-dark-pro"] },
      components: { Head: "./src/components/Head.astro" },
      // A link to a page that does not exist stops the build. A link to a file
      // of public/ passes. The editor at /admin/ is a directory of public/ that
      // scripts/prepare.mjs makes, and the twins and llms.txt are endpoints of
      // src/pages/, so they are named here.
      plugins: [
        starlightLinksValidator({
          exclude: ({ link }) =>
            link === "/admin" ||
            link === "/admin/" ||
            link === "/llms.txt" ||
            link === "/llms-full.txt" ||
            link.endsWith(".md"),
        }),
      ],
      sidebar: [
        { label: "Get started", items: [{ autogenerate: { directory: "start" } }] },
        { label: "Concepts", items: [{ autogenerate: { directory: "concepts" } }] },
        { label: "Tutorials", items: [{ autogenerate: { directory: "tutorials" } }] },
        { label: "Guides", items: [{ autogenerate: { directory: "guides" } }] },
        { label: "Project", items: [{ autogenerate: { directory: "project" } }] },
      ],
    }),
  ],
});
