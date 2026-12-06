import { describe, expect, it } from "vitest"

import { sgfHasDetails, sgfHasInfo, sgfSource } from "./sgf"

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

describe("sgfHasInfo", () => {
  it("is true when the game has players, a name, a date or a result", () => {
    expect(sgfHasInfo("(;GM[1]SZ[19]PB[Lee]PW[Gu];B[pd])")).toBe(true)
    expect(sgfHasInfo("(;GM[1]GN[Final];B[pd])")).toBe(true)
    expect(sgfHasInfo("(;SZ[19]RE[B+R];B[pd])")).toBe(true)
  })

  it("is false when the root only has board setup", () => {
    expect(sgfHasInfo("(;GM[1]FF[4]SZ[19];B[pd];W[dd])")).toBe(false)
  })

  it("ignores empty values and info that appears in later moves' comments", () => {
    expect(sgfHasInfo("(;GM[1]PB[]PW[]GN[];B[pd]C[PB[x]])")).toBe(false)
  })
})

describe("sgfHasDetails", () => {
  it("is true with komi, date, event, result or a root comment", () => {
    for (const sgf of ["(;KM[6.5];B[pd])", "(;DT[2026-01-01];B[pd])", "(;EV[Cup];B[pd])", "(;RE[W+3];B[pd])", "(;C[hello];B[pd])"]) {
      expect(sgfHasDetails(sgf)).toBe(true)
    }
  })

  it("is false with only players, or empty values", () => {
    expect(sgfHasDetails("(;PB[Lee]PW[Gu];B[pd])")).toBe(false)
    expect(sgfHasDetails("(;KM[]DT[];B[pd])")).toBe(false)
  })

  it("keeps the panel for links we can't read", () => {
    expect(sgfHasDetails("https://example.com/a.sgf")).toBe(true)
  })
})
