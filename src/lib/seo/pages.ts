import { pageSeo } from "@/content/content"
import type { PageSeoConfig, PageSeoKey } from "@/content/content.types"
import type { Locale } from "@/i18n/config"

export function getPageSeo(
  page: PageSeoKey,
  locale: Locale
): { title: string; description: string } {
  const config = pageSeo as PageSeoConfig
  const pageConfig = config[page as keyof PageSeoConfig]
  if (!pageConfig) {
    throw new Error(`No SEO config found for page: ${page}`)
  }
  const localeConfig = pageConfig[locale as keyof typeof pageConfig]
  if (!localeConfig) {
    throw new Error(`No SEO config found for page ${page} locale ${locale}`)
  }
  return localeConfig as { title: string; description: string }
}

export function getAllPageSeoEntries(): Array<{
  page: PageSeoKey
  locale: Locale
  title: string
  description: string
}> {
  const config = pageSeo as PageSeoConfig
  const entries: Array<{
    page: PageSeoKey
    locale: Locale
    title: string
    description: string
  }> = []

  for (const page of Object.keys(config) as PageSeoKey[]) {
    for (const locale of Object.keys(config[page]) as Locale[]) {
      const data = config[page][locale]
      entries.push({
        page,
        locale,
        title: data.title,
        description: data.description,
      })
    }
  }

  return entries
}
