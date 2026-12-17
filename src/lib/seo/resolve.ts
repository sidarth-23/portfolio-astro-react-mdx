import { defaultLocale, type Locale } from "@/i18n/config"

import { buildContentOgFilename } from "./content-og"

import type { CollectionEntry } from "astro:content"

export const SITE_NAME = "Sidarth G"

export interface SeoAlternate {
  hreflang: string
  href: string
}

export interface SeoExtras {
  alternates?: SeoAlternate[]
  ogImageAlt?: string
  noindex?: boolean
  jsonLd?: object[]
}

export interface SeoData extends SeoExtras {
  title: string
  description: string
  ogImage: string
  ogType: "article" | "website"
  ogLocale: string
  publishedTime?: string
  modifiedTime?: string
  canonicalUrl: string
  twitterCard: "summary_large_image"
  article?: { section?: string; tags: string[] }
}

export type ContentEntry = CollectionEntry<"blog">

function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, "")
}

function collapsePathSlashes(pathname: string): string {
  return pathname.replace(/\/{2,}/g, "/")
}

function buildAbsoluteUrl(siteUrl: string, path: string): string {
  const normalizedSite = normalizeSiteUrl(siteUrl)
  const url = new URL(path, `${normalizedSite}/`)
  url.pathname = collapsePathSlashes(url.pathname)
  return url.toString()
}

function normalizeAbsoluteUrl(urlString: string): string {
  const url = new URL(urlString)
  url.pathname = collapsePathSlashes(url.pathname)
  return url.toString()
}

/**
 * `pathWithoutLocale` is e.g. "/blog/my-post" (or "" for home). x-default
 * points at the default locale when it is available, else the first locale.
 */
export function buildLocaleAlternates(
  siteUrl: string,
  pathWithoutLocale: string,
  availableLocales: readonly Locale[]
): SeoAlternate[] {
  if (availableLocales.length === 0) return []
  const alternates = availableLocales.map((locale) => ({
    hreflang: locale,
    href: buildAbsoluteUrl(siteUrl, `/${locale}${pathWithoutLocale}`),
  }))
  const fallback =
    alternates.find((item) => item.hreflang === defaultLocale) ?? alternates[0]!
  return [...alternates, { hreflang: "x-default", href: fallback.href }]
}

export function resolveContentSeo(
  entry: ContentEntry,
  type: "blog",
  locale: Locale,
  siteUrl: string,
  extras: SeoExtras = {}
): SeoData {
  const seo = entry.data.seo
  const slug = entry.id.split("/").slice(1).join("/")
  const ogFilename = buildContentOgFilename(type, locale, slug)

  return {
    title: `${seo.title} | ${SITE_NAME}`,
    description: seo.description,
    ogImage: buildAbsoluteUrl(siteUrl, `/og/${ogFilename}`),
    ogType: type === "blog" ? "article" : "website",
    ogLocale: locale,
    publishedTime: entry.data.date.toISOString(),
    modifiedTime: entry.data.updatedDate?.toISOString(),
    canonicalUrl: buildAbsoluteUrl(siteUrl, `/${locale}/${type}/${slug}`),
    twitterCard: "summary_large_image",
    ogImageAlt: entry.data.title,
    article: { section: entry.data.category, tags: entry.data.tags },
    ...extras,
  }
}

export function resolvePageSeo(
  title: string,
  description: string,
  ogImage: string,
  ogType: "article" | "website",
  locale: Locale,
  siteUrl: string,
  path: string,
  appendSiteName = true,
  extras: SeoExtras = {}
): SeoData {
  return {
    title: appendSiteName ? `${title} | ${SITE_NAME}` : title,
    description,
    ogImage: normalizeAbsoluteUrl(ogImage),
    ogType,
    ogLocale: locale,
    canonicalUrl: buildAbsoluteUrl(siteUrl, path),
    twitterCard: "summary_large_image",
    ogImageAlt: title,
    ...extras,
  }
}
