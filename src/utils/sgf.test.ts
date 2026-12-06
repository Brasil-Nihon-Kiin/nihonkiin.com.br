import { describe, expect, it } from "vitest"

import { sgfSource } from "./sgf"

describe("sgfSource", () => {
  it("turns SGF text into a data URL the viewer can fetch", () => {
    const url = sgfSource("(;GM[1]SZ[19];B[pd];W[dd])\n")
    expect(url?.startsWith("data:application/x-go-sgf;charset=utf-8,")).toBe(true)
    expect(decodeURIComponent(url!.split(",").slice(1).join(","))).toBe("(;GM[1]SZ[19];B[pd];W[dd])")
  })

  it("accepts an https link to an .sgf file", () => {
    expect(sgfSource(" https://example.com/game.sgf ")).toBe("https://example.com/game.sgf")
  })

  it("refuses anything else", () => {
    for (const bad of ["", "hello", "javascript:alert(1)", "http://example.com/a.sgf", "/etc/passwd"]) {
      expect(sgfSource(bad)).toBeNull()
    }
  })

  it("refuses absurdly large inputs", () => {
    expect(sgfSource("(;" + "B[aa];".repeat(40000) + ")")).toBeNull()
  })
})
