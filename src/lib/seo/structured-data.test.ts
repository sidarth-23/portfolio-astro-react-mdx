import { describe, expect, it } from "vitest"

import {
  blogPostingSchema,
  blogSchema,
  breadcrumbSchema,
  personSchema,
  profilePageSchema,
  websiteSchema,
} from "./structured-data"

const siteUrl = "https://sidshub.in/"
const person = personSchema({
  siteUrl,
  name: "Sidarth G",
  jobTitle: "Software Developer",
  sameAs: ["https://github.com/sidarth-23"],
})

describe("personSchema", () => {
  it("builds a stable @id and omits image when absent", () => {
    expect(person["@id"]).toBe("https://sidshub.in/#person")
    expect(person).not.toHaveProperty("image")
  })

  it("includes image when provided", () => {
    const withImage = personSchema({
      siteUrl,
      name: "A",
      jobTitle: "B",
      sameAs: [],
      image: "https://sidshub.in/a.jpg",
    })
    expect(withImage.image).toBe("https://sidshub.in/a.jpg")
  })
})

describe("websiteSchema", () => {
  it("references the publisher person and locale", () => {
    const result = websiteSchema(siteUrl, "fr")
    expect(result["@type"]).toBe("WebSite")
    expect(result.url).toBe("https://sidshub.in/fr")
    expect(result.inLanguage).toBe("fr")
    expect(result.publisher["@id"]).toBe(person["@id"])
  })
})

describe("breadcrumbSchema", () => {
  it("numbers items from 1", () => {
    const result = breadcrumbSchema([
      { name: "Home", url: "https://sidshub.in/en" },
      { name: "Blog", url: "https://sidshub.in/en/blog" },
    ])
    expect(result.itemListElement.map((i) => i.position)).toEqual([1, 2])
    expect(result.itemListElement[1]!.item).toBe("https://sidshub.in/en/blog")
  })
})

describe("blogPostingSchema", () => {
  const base = {
    headline: "Post",
    description: "Desc",
    url: "https://sidshub.in/en/blog/post",
    image: "https://sidshub.in/og/og-blog-en-post.png",
    locale: "en" as const,
    datePublished: new Date("2024-01-15"),
    tags: ["a", "b"],
    authorName: "Sidarth G",
    authorUrl: "https://sidshub.in",
  }

  it("falls back dateModified to datePublished", () => {
    const result = blogPostingSchema(base)
    expect(result.dateModified).toBe("2024-01-15T00:00:00.000Z")
    expect(result.keywords).toBe("a, b")
    expect(result).not.toHaveProperty("articleSection")
  })

  it("uses updatedDate and category when present", () => {
    const result = blogPostingSchema({
      ...base,
      dateModified: new Date("2024-03-01"),
      category: "Engineering",
      tags: [],
    })
    expect(result.dateModified).toBe("2024-03-01T00:00:00.000Z")
    expect(result.articleSection).toBe("Engineering")
    expect(result).not.toHaveProperty("keywords")
  })
})

describe("blogSchema", () => {
  it("lists posts with ISO dates", () => {
    const result = blogSchema({
      url: "https://sidshub.in/en/blog",
      name: "Blog",
      description: "d",
      locale: "en",
      posts: [
        {
          headline: "P",
          url: "https://sidshub.in/en/blog/p",
          datePublished: new Date("2024-01-01"),
        },
      ],
    })
    expect(result.blogPost[0]!.datePublished).toBe("2024-01-01T00:00:00.000Z")
  })
})

describe("profilePageSchema", () => {
  it("nests the person without a duplicate @context", () => {
    const result = profilePageSchema(
      "https://sidshub.in/en/profile",
      "en",
      person
    )
    expect(result["@type"]).toBe("ProfilePage")
    expect(result.mainEntity).not.toHaveProperty("@context")
    expect(result.mainEntity["@type"]).toBe("Person")
  })
})
