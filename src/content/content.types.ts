import type { Locale } from "@/i18n/config"

export type {
  ProfileCertification,
  ProfileSkillGroup,
  ProfileSkillIcon,
  ProfileSkillIconSource,
  ProfileSkillItem,
} from "@/lib/schemas"

export type GlobalLinkId =
  | "archive"
  | "resume"
  | "github"
  | "linkedin"
  | "rss"
  | "email"

export type GlobalLinkIcon =
  | "archive"
  | "externalResume"
  | "github"
  | "linkedin"
  | "rss"
  | "email"

export interface GlobalLink {
  id: GlobalLinkId
  title: string
  icon: GlobalLinkIcon
  href: (locale: Locale) => string
  isExternal: boolean
}

export type SidebarNavigationTitleKey = "nav.home" | "nav.blog" | "nav.profile"

export type SidebarNavigationIcon = "home" | "blog" | "profile"

export interface SidebarNavigationContentItem {
  titleKey: SidebarNavigationTitleKey
  path: (locale: Locale) => string
  icon: SidebarNavigationIcon
}

export interface SidebarProfileContent {
  name: string
  title: string
}

export type PageSeoKey = "home" | "blog" | "profile"

export interface PageSeoEntry {
  title: string
  description: string
}

export type PageSeoConfig = Record<PageSeoKey, Record<Locale, PageSeoEntry>>
