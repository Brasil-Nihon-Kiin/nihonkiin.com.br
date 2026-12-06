import { describe, expect, it } from "vitest"

import { parseSuggestion } from "./suggestion"

describe("parseSuggestion", () => {
  it("trims and lowercases the email, trims the description", () => {
    expect(parseSuggestion(" Ana@Example.com ", "  **oi**  ")).toEqual({
      ok: true,
      value: { email: "ana@example.com", description: "**oi**" },
    })
  })

  it("rejects a missing or malformed email", () => {
    for (const email of ["", "ana", "ana@", "@x.com", "a b@x.com"]) {
      expect(parseSuggestion(email, "texto")).toEqual({ ok: false, error: "invalid_email" })
    }
  })

  it("rejects an empty or too long description", () => {
    expect(parseSuggestion("a@x.com", "  ")).toEqual({ ok: false, error: "invalid_description" })
    expect(parseSuggestion("a@x.com", "x".repeat(3001))).toEqual({ ok: false, error: "invalid_description" })
  })
})
