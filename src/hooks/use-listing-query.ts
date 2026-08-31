"use client"

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query"
import { actions } from "astro:actions"
import { useEffect, useRef } from "react"

import type { BlogListingItem, ListingResponse } from "@/lib/api/listing-api"
import type { BlogListingInput } from "@/lib/contracts"

type UseListingQueryOptions<T extends BlogListingItem> = Pick<
  BlogListingInput,
  "locale"
> &
  Partial<Omit<BlogListingInput, "locale" | "page" | "limit">> & {
    initialData?: ListingResponse<T>
    limit?: number
  }

export function useListingQuery<T extends BlogListingItem>({
  locale,
  search,
  tags,
  categories,
  sort,
  from,
  to,
  initialData,
  limit = 12,
}: UseListingQueryOptions<T>) {
  const query = useInfiniteQuery<ListingResponse<T>>({
    queryKey: [
      "listing",
      locale,
      search,
      tags,
      categories,
      sort,
      from,
      to,
      limit,
    ],
    queryFn: async ({ pageParam = 1 }) => {
      const result = await actions.listing.getBlog({
        locale,
        search: search ?? "",
        tags: tags ?? [],
        categories: categories ?? [],
        sort: sort ?? null,
        from: from ?? null,
        to: to ?? null,
        page: typeof pageParam === "number" ? pageParam : 1,
        limit,
      })
      if (result.error) throw new Error(result.error.message)
      return result.data as ListingResponse<T>
    },
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    initialData: initialData
      ? { pages: [initialData as ListingResponse<T>], pageParams: [1] }
      : undefined,
    placeholderData: (previousData) => previousData,
  })

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query

  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage()
        }
      },
      { rootMargin: "200px" }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const allItems =
    query.data?.pages.flatMap((page: ListingResponse<T>) => page.items) ?? []

  return {
    ...query,
    allItems,
    sentinelRef,
  }
}

export function usePrefetchListing<T extends BlogListingItem>(
  options: UseListingQueryOptions<T>
) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const {
      locale,
      search,
      tags,
      categories,
      sort,
      from,
      to,
      limit = 12,
    } = options

    queryClient.prefetchInfiniteQuery({
      queryKey: [
        "listing",
        locale,
        search,
        tags,
        categories,
        sort,
        from,
        to,
        limit,
      ],
      queryFn: async ({ pageParam = 1 }) => {
        const result = await actions.listing.getBlog({
          locale,
          search: search ?? "",
          tags: tags ?? [],
          categories: categories ?? [],
          sort: sort ?? null,
          from: from ?? null,
          to: to ?? null,
          page: typeof pageParam === "number" ? pageParam : 1,
          limit,
        })
        if (result.error) throw new Error(result.error.message)
        return result.data
      },
      getNextPageParam: (lastPage: ListingResponse<BlogListingItem>) =>
        lastPage.hasMore ? lastPage.page + 1 : undefined,
      initialPageParam: 1,
    })
  }, [queryClient, options])
}
