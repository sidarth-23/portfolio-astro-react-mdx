import { readdirSync } from "node:fs"
import { join } from "node:path"

import { test, expect } from "./test"

import type { Page } from "@playwright/test"

const siteUrl = process.env.SITE_URL
if (!siteUrl) throw new Error("SITE_URL is required for SEO e2e tests")

const locales = ["en", "es", "fr"] as const
const ogLocales = { en: "en_US", es: "es_ES", fr: "fr_FR" } as const

async function jsonLdTypes(page: Page): Promise<string[]> {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
  return blocks.map((block) => JSON.parse(block)["@type"] as string)
}

function collectMdxSlugs(directory: string, prefix = ""): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      return collectMdxSlugs(join(directory, entry.name), nextPrefix)
    }

    if (!entry.isFile() || !entry.name.endsWith(".mdx")) {
      return []
    }

    return [nextPrefix.slice(0, -4)]
  })
}

async function expectSeoTags(
  page: Page,
  pathname: string,
  locale: string,
  ogType: "article" | "website"
) {
  const canonical = new URL(pathname, siteUrl).toString()

  expect(await page.title()).toBeTruthy()
  expect(
    await page.locator('meta[name="description"]').getAttribute("content")
  ).toBeTruthy()
  expect(
    await page.locator('meta[property="og:title"]').getAttribute("content")
  ).toBeTruthy()
  expect(
    await page
      .locator('meta[property="og:description"]')
      .getAttribute("content")
  ).toBeTruthy()
  expect(
    await page.locator('meta[property="og:type"]').getAttribute("content")
  ).toBe(ogType)
  expect(
    await page.locator('meta[property="og:url"]').getAttribute("content")
  ).toBe(canonical)
  expect(
    await page.locator('meta[property="og:locale"]').getAttribute("content")
  ).toBe(ogLocales[locale as keyof typeof ogLocales])
  expect(
    await page.locator('link[rel="alternate"][hreflang="x-default"]').count()
  ).toBe(1)
  expect(
    await page
      .locator('link[rel="alternate"][type="application/rss+xml"]')
      .count()
  ).toBe(1)
  expect(
    await page.locator('meta[property="og:image"]').getAttribute("content")
  ).toBeTruthy()
  expect(
    await page.locator('meta[name="twitter:title"]').getAttribute("content")
  ).toBeTruthy()
  expect(
    await page
      .locator('meta[name="twitter:description"]')
      .getAttribute("content")
  ).toBeTruthy()
  expect(
    await page.locator('meta[name="twitter:image"]').getAttribute("content")
  ).toBeTruthy()
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(
    canonical
  )
}

test.describe("SEO meta tags", () => {
  test("root issues a 302 to the default locale", async ({ request }) => {
    const response = await request.get("/", { maxRedirects: 0 })
    expect(response.status()).toBe(302)
    expect(response.headers()["location"]).toBe("/en")
    expect(response.headers()["vary"]).toContain("Accept-Language")
  })

  test("root negotiates the locale from Accept-Language", async ({
    request,
  }) => {
    const response = await request.get("/", {
      maxRedirects: 0,
      headers: { "Accept-Language": "fr-FR,fr;q=0.9" },
    })
    expect(response.headers()["location"]).toBe("/fr")
  })

  for (const locale of locales) {
    for (const pathname of ["", "/profile", "/blog"] as const) {
      test(`/${locale}${pathname || ""} emits required SEO tags`, async ({
        page,
      }) => {
        const route = `/${locale}${pathname}`
        await page.goto(route)
        await expectSeoTags(page, route, locale, "website")
      })
    }

    const blogDir = join(process.cwd(), "src", "content", "blog", locale)
    for (const slug of collectMdxSlugs(blogDir)) {
      test(`/${locale}/blog/${slug} emits required SEO tags`, async ({
        page,
      }) => {
        const route = `/${locale}/blog/${slug}`
        await page.goto(route)
        await expectSeoTags(page, route, locale, "article")
      })
    }
  }

  test("canonical URLs are served directly without a redirect", async ({
    request,
  }) => {
    for (const route of ["/en", "/en/profile", "/en/blog"]) {
      const response = await request.get(route, { maxRedirects: 0 })
      expect(response.status(), route).toBe(200)
    }
  })

  test("structured data matches the page type", async ({ page }) => {
    await page.goto("/en")
    expect(await jsonLdTypes(page)).toEqual(["Person", "WebSite"])
    await page.goto("/en/profile")
    expect(await jsonLdTypes(page)).toEqual(["ProfilePage", "BreadcrumbList"])
    await page.goto("/en/blog")
    expect(await jsonLdTypes(page)).toEqual(["Blog", "BreadcrumbList"])
    await page.goto(
      "/en/blog/stop-trusting-the-client-a-real-world-guide-to-authentication"
    )
    expect(await jsonLdTypes(page)).toEqual(["BlogPosting", "BreadcrumbList"])
  })

  test("hreflang alternates cover every locale with a translation", async ({
    page,
  }) => {
    await page.goto("/en/blog")
    for (const locale of locales) {
      expect(
        await page
          .locator(`link[rel="alternate"][hreflang="${locale}"]`)
          .getAttribute("href")
      ).toBe(new URL(`/${locale}/blog`, siteUrl).toString())
    }
  })

  test("filtered blog listings are noindex, the base listing is indexable", async ({
    page,
  }) => {
    await page.goto("/en/blog")
    expect(
      await page.locator('meta[name="robots"]').getAttribute("content")
    ).toMatch(/^index/)
    await page.goto("/en/blog?sort=oldest")
    expect(
      await page.locator('meta[name="robots"]').getAttribute("content")
    ).toMatch(/^noindex/)
  })

  test("unknown routes return 404 with noindex", async ({ page }) => {
    const response = await page.goto("/en/does-not-exist")
    expect(response?.status()).toBe(404)
    expect(
      await page.locator('meta[name="robots"]').getAttribute("content")
    ).toMatch(/^noindex/)
  })

  test("/robots.txt points crawlers at the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt")
    expect(response.status()).toBe(200)
    expect(await response.text()).toContain(
      `Sitemap: ${siteUrl}/sitemap-index.xml`
    )
  })

  test("/en/rss.xml responds 200 and contains blog post links with siteUrl", async ({
    request,
  }) => {
    const response = await request.get("/en/rss.xml")
    expect(response.status()).toBe(200)
    const body = await response.text()
    expect(body).toContain(
      `${siteUrl}/en/blog/stop-trusting-the-client-a-real-world-guide-to-authentication`
    )
  })

  test("/sitemap-0.xml responds 200 and contains siteUrl loc entries", async ({
    request,
  }) => {
    const response = await request.get("/sitemap-0.xml")
    expect(response.status()).toBe(200)
    const body = await response.text()
    expect(body).toContain(`<loc>${siteUrl}/en</loc>`)
    expect(body).toContain(`<loc>${siteUrl}/en/blog</loc>`)
    expect(body).not.toContain(`<loc>${siteUrl}/</loc>`)
    expect(body).not.toMatch(/<loc>[^<]+\/<\/loc>/)
    expect(body).toContain("xhtml:link")
  })
})
