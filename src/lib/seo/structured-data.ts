import type { Locale } from "@/i18n/config"

import { SITE_NAME } from "./resolve"

const CONTEXT = "https://schema.org"

export interface PersonInput {
  siteUrl: string
  name: string
  jobTitle: string
  sameAs: string[]
  image?: string
}

export function personSchema({
  siteUrl,
  name,
  jobTitle,
  sameAs,
  image,
}: PersonInput) {
  return {
    "@context": CONTEXT,
    "@type": "Person",
    "@id": `${siteUrl.replace(/\/+$/, "")}/#person`,
    name,
    jobTitle,
    url: siteUrl,
    sameAs,
    ...(image ? { image } : {}),
  }
}

export function websiteSchema(siteUrl: string, locale: Locale) {
  const base = siteUrl.replace(/\/+$/, "")
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${base}/${locale}`,
    inLanguage: locale,
    publisher: { "@id": `${base}/#person` },
  }
}

export interface BreadcrumbItem {
  name: string
  url: string
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export interface BlogPostingInput {
  headline: string
  description: string
  url: string
  image: string
  locale: Locale
  datePublished: Date
  dateModified?: Date
  tags: string[]
  category?: string
  authorName: string
  authorUrl: string
}

export function blogPostingSchema(input: BlogPostingInput) {
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: input.headline,
    description: input.description,
    image: input.image,
    inLanguage: input.locale,
    datePublished: input.datePublished.toISOString(),
    dateModified: (input.dateModified ?? input.datePublished).toISOString(),
    ...(input.tags.length > 0 ? { keywords: input.tags.join(", ") } : {}),
    ...(input.category ? { articleSection: input.category } : {}),
    author: { "@type": "Person", name: input.authorName, url: input.authorUrl },
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
  }
}

export interface BlogListingInput {
  url: string
  name: string
  description: string
  locale: Locale
  posts: Array<{ headline: string; url: string; datePublished: Date }>
}

export function blogSchema(input: BlogListingInput) {
  return {
    "@context": CONTEXT,
    "@type": "Blog",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.locale,
    blogPost: input.posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.headline,
      url: post.url,
      datePublished: post.datePublished.toISOString(),
    })),
  }
}

export function profilePageSchema(
  url: string,
  locale: Locale,
  person: ReturnType<typeof personSchema>
) {
  const mainEntity: Omit<typeof person, "@context"> & { "@context"?: string } =
    { ...person }
  delete mainEntity["@context"]
  return {
    "@context": CONTEXT,
    "@type": "ProfilePage",
    url,
    inLanguage: locale,
    mainEntity,
  }
}
