import { describe, expect, it } from "vitest"

import { validateNewPassword } from "./passwordForm"

describe("validateNewPassword", () => {
  it("accepts a matching password of 8+ characters", () => {
    expect(validateNewPassword("senhaforte1", "senhaforte1")).toEqual({ ok: true })
  })

  it("rejects short passwords", () => {
    expect(validateNewPassword("curta", "curta")).toEqual({ ok: false, error: "too_short" })
  })

  it("rejects mismatched confirmation", () => {
    expect(validateNewPassword("senhaforte1", "senhaforte2")).toEqual({
      ok: false,
      error: "mismatch",
    })
  })

  it("rejects absurdly long passwords (hashing cost)", () => {
    const long = "a".repeat(201)
    expect(validateNewPassword(long, long)).toEqual({ ok: false, error: "too_long" })
  })
})
