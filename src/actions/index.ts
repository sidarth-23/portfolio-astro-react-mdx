import { defineAction } from "astro:actions"

import { getBlogFilters, getBlogListing } from "@/lib/api/listing-api"
import { toListingFilters } from "@/lib/api/listing-query"
import {
  blogListingInputSchema,
  listingResponseSchema,
  searchInputSchema,
  searchResponseSchema,
} from "@/lib/contracts"
import { searchSearchEngine } from "@/lib/search/flexsearch"
import { getSearchEngine } from "@/lib/search/server"

export const server = {
  listing: {
    getBlog: defineAction({
      input: blogListingInputSchema,
      handler: async (input) => {
        const [listing, filters] = await Promise.all([
          getBlogListing(input.locale, {
            ...toListingFilters(input),
            page: input.page,
            limit: input.limit,
          }),
          getBlogFilters(input.locale),
        ])

        return listingResponseSchema.parse({
          ...listing,
          availableTags: filters.tags,
          availableCategories: filters.categories,
        })
      },
    }),
  },
  search: {
    query: defineAction({
      input: searchInputSchema,
      handler: async (input) => {
        if (input.query.length < 2) {
          return { results: [] }
        }

        const engine = await getSearchEngine(input.locale)
        const results = await searchSearchEngine(engine, input.query, {
          limit: input.limit,
        })
        return searchResponseSchema.parse({ results })
      },
    }),
  },
}
