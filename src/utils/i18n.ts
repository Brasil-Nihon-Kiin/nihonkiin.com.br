export const LOCALES = ["pt", "es", "en"] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "pt"
export const LOCALE_COOKIE = "locale"

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value)
}

// The visitor's explicit choice (cookie) wins; otherwise the first language in
// the Accept-Language header that we support; otherwise Portuguese.
export function resolveLocale(
  cookieValue: string | undefined,
  acceptLanguage: string | null | undefined,
): Locale {
  if (isLocale(cookieValue)) return cookieValue

  for (const entry of (acceptLanguage ?? "").split(",")) {
    const language = entry.split(";")[0].trim().toLowerCase().split("-")[0]
    if (isLocale(language)) return language
  }
  return DEFAULT_LOCALE
}
