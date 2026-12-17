import rss, { type RSSFeedItem } from "@astrojs/rss"
import { SITE_URL } from "astro:env/server"

import { locales, defaultLocale, type Locale } from "@/i18n/config"
import { t } from "@/i18n/ui"
import { getPublishedBlogPosts } from "@/lib/content/queries"
import { SITE_NAME } from "@/lib/seo/resolve"

export const prerender = true

export async function getStaticPaths() {
  return locales.map((locale) => ({ params: { locale } }))
}

export async function GET(context: { params: { locale: string } }) {
  const locale = context.params.locale as Locale
  const posts = await getPublishedBlogPosts(locale)

  return rss({
    title:
      locale === defaultLocale
        ? `${SITE_NAME}'s Blog`
        : `${SITE_NAME}'s Blog (${locale})`,
    description: t(locale, "rss.description"),
    site: SITE_URL,
    items: posts.map(
      (post): RSSFeedItem => ({
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: `/${locale}/blog/${post.id.split("/").slice(1).join("/")}`,
        categories: post.data.tags,
        author: SITE_NAME,
      })
    ),
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: [
      `<language>${locale}</language>`,
      `<atom:link href="${new URL(`/${locale}/rss.xml`, SITE_URL).toString()}" rel="self" type="application/rss+xml" />`,
    ].join(""),
  })
}
