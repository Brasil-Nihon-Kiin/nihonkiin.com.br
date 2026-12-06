import { describe, expect, it } from "vitest"

import { siteUrl } from "./siteUrl"

describe("siteUrl", () => {
  it("prefers NEXT_PUBLIC_BASE_URL and drops a trailing slash", () => {
    expect(siteUrl({ NEXT_PUBLIC_BASE_URL: "https://nihonkiin.com.br/" })).toBe(
      "https://nihonkiin.com.br",
    )
  })

  it("falls back to the Vercel production domain", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "nihonkiin.com.br" })).toBe(
      "https://nihonkiin.com.br",
    )
  })

  it("falls back to localhost in development", () => {
    expect(siteUrl({})).toBe("http://localhost:3000")
    expect(siteUrl({ NEXT_PUBLIC_BASE_URL: "  " })).toBe("http://localhost:3000")
  })
})
