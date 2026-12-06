import { describe, expect, it } from "vitest"

import { DEFAULT_LOCALE, isLocale, resolveLocale } from "./i18n"

describe("isLocale", () => {
  it("accepts only the supported locales", () => {
    expect(isLocale("pt")).toBe(true)
    expect(isLocale("es")).toBe(true)
    expect(isLocale("en")).toBe(true)
    expect(isLocale("fr")).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })
})

describe("resolveLocale", () => {
  it("prefers a valid cookie over the browser language", () => {
    expect(resolveLocale("es", "en-US,en;q=0.9")).toBe("es")
  })

  it("ignores an invalid cookie", () => {
    expect(resolveLocale("klingon", "en-US")).toBe("en")
  })

  it("picks the first supported language the browser asks for", () => {
    expect(resolveLocale(undefined, "fr-FR,es-AR;q=0.8,en;q=0.5")).toBe("es")
    expect(resolveLocale(undefined, "pt-BR,pt;q=0.9")).toBe("pt")
  })

  it("falls back to Portuguese", () => {
    expect(resolveLocale(undefined, "de-DE,fr;q=0.8")).toBe(DEFAULT_LOCALE)
    expect(resolveLocale(undefined, null)).toBe("pt")
  })
})
