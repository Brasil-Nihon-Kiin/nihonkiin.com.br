import { describe, expect, it } from "vitest"

import { parseProfileForm } from "./profileForm"

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

describe("parseProfileForm", () => {
  it("trims fields and turns blanks into null", () => {
    expect(
      parseProfileForm(
        form({ nick: "  fanaro ", country: "br", ogsLink: "", description: " " }),
      ),
    ).toEqual({
      ok: true,
      value: { nick: "fanaro", country: "BR", ogsLink: null, description: null },
    })
  })

  it("accepts an http(s) OGS link", () => {
    const parsed = parseProfileForm(
      form({ ogsLink: "https://online-go.com/user/view/1" }),
    )
    expect(parsed).toMatchObject({
      ok: true,
      value: { ogsLink: "https://online-go.com/user/view/1" },
    })
  })

  it("rejects links that are not http(s), e.g. javascript:", () => {
    expect(parseProfileForm(form({ ogsLink: "javascript:alert(1)" })).ok).toBe(false)
    expect(parseProfileForm(form({ ogsLink: "not a url" })).ok).toBe(false)
  })

  it("rejects an unknown country code", () => {
    expect(parseProfileForm(form({ country: "ZZZZ" })).ok).toBe(false)
  })

  it("rejects overly long fields", () => {
    expect(parseProfileForm(form({ nick: "x".repeat(41) })).ok).toBe(false)
    expect(parseProfileForm(form({ description: "x".repeat(1001) })).ok).toBe(false)
  })
})
