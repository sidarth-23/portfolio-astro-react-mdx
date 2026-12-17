// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig, envField } from "astro/config"
import react from "@astrojs/react"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import cloudflare from "@astrojs/cloudflare"
import { execFileSync } from "node:child_process"
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { loadEnv } from "vite"
import rehypeSlug from "rehype-slug"
import { filenameTransformer } from "./src/lib/codeblock/shiki"
import { rehypeCodeBlocks } from "./src/lib/codeblock/rehype"
import { remarkCodeGroup } from "./src/lib/codeblock/remark"

const locales = ["en", "es", "fr"]
const defaultLocale = "en"

const { SITE_URL: siteUrl } = loadEnv(
  process.env.NODE_ENV ?? "production",
  import.meta.dirname,
  ""
)
if (!siteUrl) {
  throw new Error(
    "SITE_URL is required. Set it in .env or the process environment."
  )
}

function generateSearchIndex() {
  execFileSync("bun", ["scripts/generate-search-index.ts"], {
    stdio: "inherit",
  })
}

/** @type {import('astro').AstroIntegration} */
const searchIndexIntegration = {
  name: "generate-search-index",
  hooks: {
    // Fires for dev, build, and `astro sync` (which `astro check` runs),
    // replacing the previous predev/prebuild/pretypecheck npm scripts.
    "astro:config:done": () => {
      generateSearchIndex()
    },
    "astro:server:setup": ({ server }) => {
      const watchedRoot = path.resolve(import.meta.dirname, "src/content")
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let timer
      const onChange = (/** @type {string} */ file) => {
        if (!file.startsWith(watchedRoot)) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          try {
            generateSearchIndex()
          } catch (error) {
            console.error("[search-index] regeneration failed:", error)
          }
        }, 300)
      }
      server.watcher.on("add", onChange)
      server.watcher.on("change", onChange)
      server.watcher.on("unlink", onChange)
    },
  },
}

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare({
    imageService: {
      build: "compile",
      runtime: "cloudflare-binding",
    },
  }),
  vite: {
    resolve: {
      dedupe: ["react", "react-dom"],
    },
    plugins: [tailwindcss()],
  },
  integrations: [
    searchIndexIntegration,
    {
      name: "generate-og-images",
      hooks: {
        "astro:build:start": () => {
          execFileSync("bun", ["scripts/generate-og-images.ts"], {
            stdio: "inherit",
          })
        },
      },
    },
    react(),
    mdx({
      remarkPlugins: [remarkCodeGroup],
      rehypePlugins: [rehypeSlug, rehypeCodeBlocks],
    }),
    sitemap({
      i18n: {
        defaultLocale,
        locales: Object.fromEntries(locales.map((locale) => [locale, locale])),
      },
      // "/" is a per-visitor redirect and "/404" must never be indexed.
      filter: (page) => {
        const { pathname } = new URL(page)
        return pathname !== "/" && !pathname.startsWith("/404")
      },
      // The blog listing is server-rendered (filters via query string), so the
      // sitemap integration cannot discover it from the build output.
      customPages: locales.map(
        (locale) => `${siteUrl.replace(/\/+$/, "")}/${locale}/blog`
      ),
    }),
    {
      name: "style-sitemaps",
      hooks: {
        // @astrojs/sitemap's xslURL hardcodes type="text/xsl", which Chrome no
        // longer renders (XSLT removed); a CSS stylesheet still works everywhere.
        "astro:build:done": async ({ dir }) => {
          const root = fileURLToPath(dir)
          const declaration = '<?xml version="1.0" encoding="UTF-8"?>'
          const pi = '<?xml-stylesheet type="text/css" href="/sitemap.css"?>'
          for (const file of await readdir(root)) {
            if (!/^sitemap.*\.xml$/.test(file)) continue
            const xml = await readFile(path.join(root, file), "utf8")
            await writeFile(
              path.join(root, file),
              xml.replace(declaration, declaration + pi)
            )
          }
        },
      },
    },
  ],
  markdown: {
    shikiConfig: {
      transformers: [filenameTransformer()],
    },
  },
  site: siteUrl,
  trailingSlash: "never",
  build: {
    // Emits en.html instead of en/index.html so Cloudflare serves /en directly;
    // the default directory format makes every slash-less canonical a redirect.
    format: "file",
  },
  env: {
    schema: {
      SITE_URL: envField.string({
        context: "server",
        access: "public",
        url: true,
      }),
    },
  },
  i18n: {
    locales,
    defaultLocale,
    routing: {
      prefixDefaultLocale: true,
    },
  },
})
