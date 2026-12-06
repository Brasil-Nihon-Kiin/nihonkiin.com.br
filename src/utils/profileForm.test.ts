import { describe, expect, it } from "vitest"

import { parseProfileForm } from "./profileForm"

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

describe("parseProfileForm", () => {
  it("trims fields and turns blanks into null", () => {
    expect(parseProfileForm(form({ country: "br", state: " ", city: "", description: " " }))).toEqual({
      ok: true,
      value: { country: "BR", state: null, city: null, description: null, accounts: [] },
    })
  })

  it("keeps state and city", () => {
    expect(parseProfileForm(form({ state: " São Paulo ", city: "Campinas" }))).toMatchObject({
      ok: true,
      value: { state: "São Paulo", city: "Campinas" },
    })
  })

  it("rejects an unknown country code", () => {
    expect(parseProfileForm(form({ country: "ZZZZ" })).ok).toBe(false)
  })

  it("rejects overly long fields", () => {
    expect(parseProfileForm(form({ description: "x".repeat(1001) })).ok).toBe(false)
    expect(parseProfileForm(form({ city: "x".repeat(81) })).ok).toBe(false)
  })

  describe("playing accounts", () => {
    function withAccounts(rows: [string, string][]) {
      const data = new FormData()
      for (const [server, account] of rows) {
        data.append("accountServer", server)
        data.append("accountName", account)
      }
      return data
    }

    it("pairs servers with account names and trims them", () => {
      expect(parseProfileForm(withAccounts([[" OGS ", " psygo "], ["KGS", "psygo2"]]))).toMatchObject({
        ok: true,
        value: {
          accounts: [
            { server: "OGS", account: "psygo" },
            { server: "KGS", account: "psygo2" },
          ],
        },
      })
    })

    it("skips completely empty rows", () => {
      expect(parseProfileForm(withAccounts([["", ""], ["OGS", "a"]]))).toMatchObject({
        ok: true,
        value: { accounts: [{ server: "OGS", account: "a" }] },
      })
    })

    it("rejects a row with only one of the two fields", () => {
      expect(parseProfileForm(withAccounts([["OGS", ""]])).ok).toBe(false)
      expect(parseProfileForm(withAccounts([["", "a"]])).ok).toBe(false)
    })

    it("limits the number and length of accounts", () => {
      expect(parseProfileForm(withAccounts(Array.from({ length: 21 }, (_, i) => ["S", `a${i}`]))).ok).toBe(false)
      expect(parseProfileForm(withAccounts([["S".repeat(41), "a"]])).ok).toBe(false)
      expect(parseProfileForm(withAccounts([["S", "a".repeat(61)]])).ok).toBe(false)
    })
  })
})
