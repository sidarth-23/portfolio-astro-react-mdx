import { z } from "astro/zod"

import { locales } from "@/i18n/config"

export const slugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case")

export const seoSchema = z.object({
  title: z.string().min(1).max(60),
  description: z.string().min(1).max(160),
})

export const linkSchema = z.object({
  type: z.enum(["github", "link"]),
  url: z.url(),
})

export const tagSchema = z.string().min(1).max(50)

export const dateSchema = z
  .union([z.date(), z.iso.datetime()])
  .transform((val) => (val instanceof Date ? val : new Date(val)))

export const profileSkillIconSchema = z.object({
  source: z.enum(["simple", "huge", "custom"]),
  name: z.string().min(1),
})

export const profileSkillItemSchema = z.object({
  label: z.string().min(1),
  icon: profileSkillIconSchema,
})

export const profileSkillGroupSchema = z.object({
  title: z.string().min(1),
  items: z.array(profileSkillItemSchema).min(1),
})

export const profileCertificationSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
})

// Frontmatter for the single-MDX profile biopic. The narrative lives in the
// body; this carries the header metadata + the reference-style skills/certs.
export const profileFrontmatterSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  tagline: z.string().min(1),
  focus: z.array(z.string().min(1)).min(1),
  skills: z.array(profileSkillGroupSchema).min(1),
  certifications: z.array(profileCertificationSchema).min(1),
})
export const blogFrontmatterSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  date: dateSchema,
  updatedDate: dateSchema.optional(),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  links: z.array(linkSchema).default([]),
  tags: z.array(tagSchema).default([]),
  category: z.string().min(1).optional(),
  series: z.string().optional(),
  seo: seoSchema,
  locale: z.enum(locales).default("en"),
})
export type ProfileSkillIcon = z.infer<typeof profileSkillIconSchema>
export type ProfileSkillIconSource = ProfileSkillIcon["source"]
export type ProfileSkillItem = z.infer<typeof profileSkillItemSchema>
export type ProfileSkillGroup = z.infer<typeof profileSkillGroupSchema>
export type ProfileCertification = z.infer<typeof profileCertificationSchema>
export type ProfileFrontmatter = z.infer<typeof profileFrontmatterSchema>
export type BlogFrontmatter = z.infer<typeof blogFrontmatterSchema>
export type PostLink = z.infer<typeof linkSchema>
export type Tag = z.infer<typeof tagSchema>
export type SeoMetadata = z.infer<typeof seoSchema>
