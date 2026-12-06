import { describe, expect, it } from "vitest"

import { parseRating, userPath } from "./userPath"

describe("userPath", () => {
  it("uses the username when there is one", () => {
    expect(userPath({ id: "abc", username: "philippe.fanaro" })).toBe("/usuario/philippe.fanaro")
  })

  it("falls back to the id for users without a username", () => {
    expect(userPath({ id: "abc", username: null })).toBe("/usuario/abc")
  })
})

describe("parseRating", () => {
  it("accepts whole numbers from 0 to 3000", () => {
    expect(parseRating("1850")).toEqual({ ok: true, value: 1850 })
    expect(parseRating(" 0 ")).toEqual({ ok: true, value: 0 })
    expect(parseRating("3000")).toEqual({ ok: true, value: 3000 })
  })

  it("refuses everything else", () => {
    for (const bad of ["", "abc", "12.5", "-1", "3001", "1e3"]) {
      expect(parseRating(bad)).toEqual({ ok: false })
    }
  })
})
