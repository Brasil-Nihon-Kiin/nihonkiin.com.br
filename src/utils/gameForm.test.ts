import { describe, expect, it } from "vitest"

import { parseGameForm } from "./gameForm"

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

const valid = {
  divisionId: "4",
  blackId: "user-1",
  whiteId: "user-2",
  ratingBlack: "1500",
  ratingDiffBlack: "12",
  ratingWhite: "1480",
  ratingDiffWhite: "-12",
  result: "B+3.5",
}

describe("parseGameForm", () => {
  it("parses the required fields", () => {
    const parsed = parseGameForm(form(valid))
    expect(parsed).toMatchObject({
      ok: true,
      value: {
        divisionId: 4,
        blackId: "user-1",
        whiteId: "user-2",
        ratingBlack: 1500,
        ratingDiffBlack: 12,
        ratingWhite: 1480,
        ratingDiffWhite: -12,
        result: "B+3.5",
        reviewed: false,
      },
    })
  })

  it("parses the optional fields and leaves blanks undefined", () => {
    const parsed = parseGameForm(
      form({ ...valid, komi: "6.5", handicapStones: "", reviewed: "on", ogsLink: " https://ogs/1 " }),
    )
    expect(parsed).toMatchObject({
      ok: true,
      value: { komi: 6.5, handicapStones: undefined, reviewed: true, ogsLink: "https://ogs/1" },
    })
  })

  it("rejects a missing required field", () => {
    for (const key of Object.keys(valid)) {
      const { [key]: _removed, ...rest } = valid as Record<string, string>
      void _removed
      expect(parseGameForm(form(rest)).ok).toBe(false)
    }
  })

  it("rejects non-numeric ratings", () => {
    expect(parseGameForm(form({ ...valid, ratingBlack: "abc" })).ok).toBe(false)
  })

  it("rejects a user playing themselves", () => {
    expect(parseGameForm(form({ ...valid, whiteId: "user-1" })).ok).toBe(false)
  })
})
