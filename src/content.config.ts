import { glob } from "astro/loaders"
import { defineCollection } from "astro:content"

import { blogFrontmatterSchema, profileFrontmatterSchema } from "@/lib/schemas"

const blog = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/blog" }),
  schema: ({ image }) =>
    blogFrontmatterSchema.extend({
      coverImage: image(),
    }),
})

const profile = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/profile" }),
  schema: profileFrontmatterSchema,
})

export const collections = {
  blog,
  profile,
}
