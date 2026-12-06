import { cookies, headers } from "next/headers"

import { LOCALE_COOKIE, resolveLocale, type Locale } from "@utils"

import { getMessages, INTL_LOCALE, type MessageKey } from "./messages"

export async function getLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()])
  return resolveLocale(
    cookieStore.get(LOCALE_COOKIE)?.value,
    headerStore.get("accept-language"),
  )
}

// For server components: `const { t, locale, intlLocale } = await getT()`.
export async function getT() {
  const locale = await getLocale()
  const messages = getMessages(locale)
  return {
    locale,
    intlLocale: INTL_LOCALE[locale],
    t: (key: MessageKey) => messages[key],
  }
}
