import { describe, expect, it } from "vitest"

import {
  generateResetToken,
  hashResetToken,
  isResetTokenUsable,
  RESET_TOKEN_TTL_MS,
} from "./resetToken"

describe("generateResetToken", () => {
  it("returns a url-safe random token and the hash to store", () => {
    const { token, tokenHash } = generateResetToken()
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(tokenHash).toBe(hashResetToken(token))
    expect(tokenHash).not.toContain(token)
  })

  it("never repeats", () => {
    expect(generateResetToken().token).not.toBe(generateResetToken().token)
  })
})

describe("hashResetToken", () => {
  it("is deterministic and a sha256 hex digest", () => {
    expect(hashResetToken("abc")).toBe(hashResetToken("abc"))
    expect(hashResetToken("abc")).toMatch(/^[0-9a-f]{64}$/)
    expect(hashResetToken("abc")).not.toBe(hashResetToken("abd"))
  })
})

describe("isResetTokenUsable", () => {
  const now = new Date("2026-12-06T12:00:00Z")
  const inFuture = new Date(now.getTime() + 1000)

  it("accepts an unused, unexpired token", () => {
    expect(isResetTokenUsable({ expiresAt: inFuture, usedAt: null }, now)).toBe(true)
  })

  it("rejects an expired token", () => {
    expect(isResetTokenUsable({ expiresAt: now, usedAt: null }, now)).toBe(false)
    expect(
      isResetTokenUsable({ expiresAt: new Date(now.getTime() - 1), usedAt: null }, now),
    ).toBe(false)
  })

  it("rejects an already used token", () => {
    expect(isResetTokenUsable({ expiresAt: inFuture, usedAt: now }, now)).toBe(false)
  })

  it("expires after one hour", () => {
    expect(RESET_TOKEN_TTL_MS).toBe(60 * 60 * 1000)
  })
})
