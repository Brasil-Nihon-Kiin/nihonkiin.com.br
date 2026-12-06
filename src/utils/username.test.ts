import { describe, expect, it } from "vitest"

import { parseUsername } from "./username"

describe("parseUsername", () => {
  it("trims and lowercases", () => {
    expect(parseUsername("  Fanaro_99 ")).toEqual({ ok: true, value: "fanaro_99" })
  })

  it("needs 3 to 20 characters", () => {
    expect(parseUsername("ab")).toEqual({ ok: false, reason: "too_short" })
    expect(parseUsername("a".repeat(21))).toEqual({ ok: false, reason: "too_long" })
    expect(parseUsername("abc").ok).toBe(true)
    expect(parseUsername("a".repeat(20)).ok).toBe(true)
  })

  it("allows only letters, digits and underscores", () => {
    expect(parseUsername("joão")).toEqual({ ok: false, reason: "invalid_chars" })
    expect(parseUsername("a b c")).toEqual({ ok: false, reason: "invalid_chars" })
    expect(parseUsername("a-b-c")).toEqual({ ok: false, reason: "invalid_chars" })
  })

  it("blocks names that could pass for the staff", () => {
    expect(parseUsername("Admin")).toEqual({ ok: false, reason: "reserved" })
    expect(parseUsername("moderador")).toEqual({ ok: false, reason: "reserved" })
  })

  it("allows dots and underscores inside the name", () => {
    expect(parseUsername("Philippe.Fanaro")).toEqual({ ok: true, value: "philippe.fanaro" })
    expect(parseUsername("go_player.1").ok).toBe(true)
  })

  it("refuses leading, trailing and doubled dots", () => {
    for (const bad of [".abc", "abc.", "a..b"]) {
      expect(parseUsername(bad)).toEqual({ ok: false, reason: "invalid_chars" })
    }
  })
})
