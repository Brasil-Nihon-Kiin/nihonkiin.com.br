import { describe, expect, it } from "vitest"

import { parseLeagueText } from "./leagueText"

describe("parseLeagueText", () => {
  it("trims the title and requires it", () => {
    expect(parseLeagueText("title", "  Liga 2026 ")).toEqual({ ok: true, value: "Liga 2026" })
    expect(parseLeagueText("title", "   ")).toEqual({ ok: false })
  })

  it("limits the title", () => {
    expect(parseLeagueText("title", "x".repeat(121)).ok).toBe(false)
  })

  it("allows an empty description (back to the default) and trims it", () => {
    expect(parseLeagueText("description", "  ")).toEqual({ ok: true, value: null })
    expect(parseLeagueText("description", " **oi** ")).toEqual({ ok: true, value: "**oi**" })
  })

  it("limits the description", () => {
    expect(parseLeagueText("description", "x".repeat(2001)).ok).toBe(false)
  })
})
