"use client"

import { createContext, useContext, type ReactNode } from "react"

import type { Locale } from "@utils"

import { getMessages, type MessageKey } from "./messages"

const LocaleContext = createContext<Locale>("pt")

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale
  children: ReactNode
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useLocale(): Locale {
  return useContext(LocaleContext)
}

export function useT() {
  const locale = useLocale()
  const messages = getMessages(locale)
  return (key: MessageKey) => messages[key]
}
