import { z } from "astro/zod"

import { locales } from "@/i18n/config"

export const listingSortSchema = z.enum([
  "date-desc",
  "date-asc",
  "title-asc",
  "title-desc",
])

const dateParamSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .nullable()
  .default(null)

export const blogListingInputSchema = z.object({
  locale: z.enum(locales),
  search: z.string().trim().default(""),
  tags: z.array(z.string()).default([]),
  categories: z.array(z.string()).default([]),
  sort: listingSortSchema.nullable().default(null),
  from: dateParamSchema,
  to: dateParamSchema,
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().default(12),
})

export const searchInputSchema = z.object({
  locale: z.enum(locales),
  query: z.string().trim(),
  limit: z.number().int().min(1).max(50).default(8),
})

export const listingImageSchema = z.object({
  src: z.string(),
  srcSet: z.string(),
  sizes: z.string(),
  width: z.number(),
  height: z.number(),
  alt: z.string(),
})

export const blogListingItemSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  date: z.string(),
  updatedDate: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()),
  coverImage: listingImageSchema,
})

export const listingResponseSchema = z.object({
  items: z.array(blogListingItemSchema),
  hasMore: z.boolean(),
  total: z.number(),
  page: z.number(),
  availableTags: z.array(z.string()),
  availableCategories: z.array(z.string()),
})

export const matchRangeSchema = z.object({ start: z.number(), end: z.number() })

export const searchKindSchema = z.enum(["page", "section", "item"])
export const searchScopeSchema = z.enum(["blog", "profile"])

export const searchResultSchema = z.object({
  id: z.string(),
  title: z.string(),
  sectionTitle: z.string().optional(),
  url: z.string(),
  kind: searchKindSchema,
  scope: searchScopeSchema,
  snippet: z.string(),
  snippetMatches: z.array(matchRangeSchema),
  titleMatches: z.array(matchRangeSchema),
  sectionTitleMatches: z.array(matchRangeSchema),
})

export const searchResponseSchema = z.object({
  results: z.array(searchResultSchema),
})

export type BlogListingInput = z.infer<typeof blogListingInputSchema>
export type SearchInput = z.infer<typeof searchInputSchema>
export type ListingImage = z.infer<typeof listingImageSchema>
export type BlogListingItem = z.infer<typeof blogListingItemSchema>
export type ListingResponse = z.infer<typeof listingResponseSchema>
export type SearchResult = z.infer<typeof searchResultSchema>
export type SearchResponse = z.infer<typeof searchResponseSchema>
export type MatchRange = z.infer<typeof matchRangeSchema>
export type ListingSort = z.infer<typeof listingSortSchema>
export type SearchScope = z.infer<typeof searchScopeSchema>
export type SearchKind = z.infer<typeof searchKindSchema>
export const SORT_VALUES = listingSortSchema.options
