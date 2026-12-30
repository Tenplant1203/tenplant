// @ts-check
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import remarkBreaks from "remark-breaks";
import { remarkObsidianCallout } from "./src/lib/remark-obsidian-callout.ts";
import { remarkObsidianHighlight } from "./src/lib/remark-obsidian-highlight.ts";
import { yukihiDarkShikiTheme } from "./src/lib/shiki-yukihi.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://tenplant.dev",
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith("/404/"),
    }),
  ],
  build: {
    inlineStylesheets: "always",
  },
  output: "static",
  compressHTML: true,
  image: {
    layout: "constrained",
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkBreaks,
        remarkObsidianCallout,
        remarkObsidianHighlight,
      ],
    }),
    shikiConfig: {
      theme: yukihiDarkShikiTheme,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
