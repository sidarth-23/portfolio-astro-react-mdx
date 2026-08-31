import { getCollection, type CollectionEntry } from "astro:content"

import { locales, type Locale } from "@/i18n/config"
import type { tagSchema } from "@/lib/schemas"

import type { z } from "astro/zod"

type Tag = z.infer<typeof tagSchema>

function getLocaleFromSlug(slug: string): Locale {
  const firstSegment = slug.split("/")[0]
  if (locales.includes(firstSegment as Locale)) {
    return firstSegment as Locale
  }
  return "en"
}

function filterByLocale(
  entries: CollectionEntry<"blog">[],
  locale: Locale
): CollectionEntry<"blog">[] {
  return entries.filter((entry) => {
    const entryLocale = entry.data.locale ?? getLocaleFromSlug(entry.id)
    return entryLocale === locale
  })
}

export async function getPublishedBlogPosts(locale: Locale = "en") {
  const posts = await getCollection("blog", ({ data }) => !data.draft)
  const filtered = filterByLocale(posts, locale)
  return filtered.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export function getAllTags(posts: CollectionEntry<"blog">[]): Tag[] {
  const tags = new Set<Tag>()
  for (const post of posts) {
    for (const tag of post.data.tags) {
      tags.add(tag)
    }
  }
  return Array.from(tags).sort()
}

export function getAllCategories(posts: CollectionEntry<"blog">[]): string[] {
  const categories = new Set<string>()
  for (const post of posts) {
    if (post.data.category) {
      categories.add(post.data.category)
    }
  }
  return Array.from(categories).sort()
}
