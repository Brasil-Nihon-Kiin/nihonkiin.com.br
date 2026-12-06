import { describe, expect, it } from "vitest"

import {
  cellResult,
  findLatestGame,
  ratingToRank,
  standings,
  winnerFromResult,
  type LeagueGame,
} from "./league"

// Games are passed newest-first, like the database query returns them.
const games: LeagueGame[] = [
  { id: 3, blackId: "b", whiteId: "a", result: "W+R" }, // a beats b (latest)
  { id: 2, blackId: "a", whiteId: "b", result: "B+3.5" }, // a beat b earlier
  { id: 1, blackId: "a", whiteId: "c", result: "W+0.5" }, // c beat a
]

describe("winnerFromResult", () => {
  it("reads the winner from the first letter", () => {
    expect(winnerFromResult("B+3.5")).toBe("B")
    expect(winnerFromResult("W+R")).toBe("W")
    expect(winnerFromResult("  w+T ")).toBe("W")
  })

  it("returns null for unknown or empty results", () => {
    expect(winnerFromResult("")).toBeNull()
    expect(winnerFromResult("Void")).toBeNull()
    expect(winnerFromResult("0")).toBeNull()
  })
})

describe("ratingToRank", () => {
  it("maps 2000+ to dan ranks, one per 100 points", () => {
    expect(ratingToRank(2000)).toBe("1d")
    expect(ratingToRank(2099)).toBe("1d")
    expect(ratingToRank(2100)).toBe("2d")
  })

  it("maps below 2000 to kyu ranks", () => {
    expect(ratingToRank(1999)).toBe("1k")
    expect(ratingToRank(1900)).toBe("1k")
    expect(ratingToRank(1899)).toBe("2k")
  })

  it("clamps to 20k", () => {
    expect(ratingToRank(0)).toBe("20k")
    expect(ratingToRank(-500)).toBe("20k")
  })
})

describe("findLatestGame", () => {
  it("finds the newest game between two users, either colour", () => {
    expect(findLatestGame(games, "a", "b")?.id).toBe(3)
    expect(findLatestGame(games, "b", "a")?.id).toBe(3)
  })

  it("returns undefined when they never played", () => {
    expect(findLatestGame(games, "b", "c")).toBeUndefined()
  })
})

describe("cellResult", () => {
  it("is a win for the row user who won the latest game", () => {
    expect(cellResult(games, "a", "b")).toEqual({ outcome: "win", gameId: 3 })
  })

  it("is a loss for the other side", () => {
    expect(cellResult(games, "b", "a")).toEqual({ outcome: "loss", gameId: 3 })
    expect(cellResult(games, "a", "c")).toEqual({ outcome: "loss", gameId: 1 })
  })

  it("is null when there is no game", () => {
    expect(cellResult(games, "b", "c")).toBeNull()
  })

  it("is a loss for both when the result has no winner", () => {
    const voided: LeagueGame[] = [
      { id: 9, blackId: "a", whiteId: "b", result: "Void" },
    ]
    expect(cellResult(voided, "a", "b")).toEqual({ outcome: "loss", gameId: 9 })
  })
})

describe("standings", () => {
  it("counts one win or loss per opponent, from the latest game", () => {
    expect(standings(["a", "b", "c"], games)).toEqual({
      a: { wins: 1, losses: 1 },
      b: { wins: 0, losses: 1 },
      c: { wins: 1, losses: 0 },
    })
  })

  it("ignores games against users outside the division", () => {
    expect(standings(["a", "b"], games)).toEqual({
      a: { wins: 1, losses: 0 },
      b: { wins: 0, losses: 1 },
    })
  })

  it("starts everyone at zero", () => {
    expect(standings(["a", "b"], [])).toEqual({
      a: { wins: 0, losses: 0 },
      b: { wins: 0, losses: 0 },
    })
  })
})
