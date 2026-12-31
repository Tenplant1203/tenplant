// @ts-check
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import remarkBreaks from "remark-breaks";
import { remarkObsidianCallout } from "./src/lib/remark-obsidian-callout.ts";
import { remarkObsidianHighlight } from "./src/lib/remark-obsidian-highlight.ts";
import { yukihiDarkShikiTheme } from "./src/lib/shiki-yukihi.ts";

/**
 * Collects HTML files recursively under a directory.
 * @param {string} dir
 * @returns {string[]}
 */
function collectHtmlFiles(dir) {
  /** @type {string[]} */
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectHtmlFiles(fullPath));
    } else if (entry.name.endsWith(".html")) {
      files.push(fullPath);
    }
  }
  return files;
}

/**
 * Generates a hash-based Content-Security-Policy header into dist/_headers
 * without allowing 'unsafe-inline' in script-src.
 * @returns {import("astro").AstroIntegration}
 */
function cspHeadersIntegration() {
  return {
    name: "csp-headers",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const distDir = fileURLToPath(dir);
        const headersPath = path.join(distDir, "_headers");
        const scriptHashes = new Set();

        for (const htmlFile of collectHtmlFiles(distDir)) {
          const html = readFileSync(htmlFile, "utf8");
          for (const match of html.matchAll(
            /<script([^>]*)>([\s\S]*?)<\/script>/g,
          )) {
            const attrs = match[1];
            const body = match[2];
            if (/\bsrc\s*=/.test(attrs) || attrs.includes("ld+json")) {
              continue;
            }
            const hash = createHash("sha256")
              .update(body, "utf8")
              .digest("base64");
            scriptHashes.add(`'sha256-${hash}'`);
          }
        }

        const scriptSrc = [
          "'self'",
          "https://static.cloudflareinsights.com",
          ...Array.from(scriptHashes).sort(),
        ].join(" ");

        const csp = [
          "default-src 'self'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
          "object-src 'none'",
          "img-src 'self' data:",
          "style-src 'self' 'unsafe-inline'",
          `script-src ${scriptSrc}`,
          "connect-src 'self' https://cloudflareinsights.com",
          "font-src 'self'",
          "upgrade-insecure-requests",
        ].join("; ");

        const headers = readFileSync(headersPath, "utf8");
        const updatedHeaders = headers.replace(
          /^\/\*\r?\n/m,
          (line) => `${line}  Content-Security-Policy: ${csp}\n`,
        );
        if (updatedHeaders === headers) {
          throw new Error("Could not find /* rule in dist/_headers for CSP");
        }
        writeFileSync(headersPath, updatedHeaders, "utf8");
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: "https://tenplant.dev",
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith("/404/"),
    }),
    cspHeadersIntegration(),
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
