export const locales = ["en", "es", "fr"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

export const localeLabels: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
}

export function isValidLocale(value: string): value is Locale {
  return locales.includes(value as Locale)
}

export const ogLocaleMap: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
}
