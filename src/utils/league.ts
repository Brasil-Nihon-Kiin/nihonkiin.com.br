export type LeagueGame = {
  id: number
  blackId: string
  whiteId: string
  result: string
}

export type CellResult = { outcome: "win" | "loss"; gameId: number }

// Reads who won off of a result string like "B+3.5" or "W+R".
export function winnerFromResult(result: string): "B" | "W" | null {
  const first = result.trim().charAt(0).toUpperCase()
  return first === "B" || first === "W" ? first : null
}

// 2000+ is dan ranks, one rank per 100 points (2000-2099 = 1d).
// Below 2000, kyu ranks mirror that, clamped to 1k-20k.
export function ratingToRank(rating: number): string {
  if (rating >= 2000) return `${Math.floor((rating - 2000) / 100) + 1}d`

  const kyu = Math.min(Math.max(Math.floor((1999 - rating) / 100) + 1, 1), 20)
  return `${kyu}k`
}

// `games` must be sorted newest-first, so the first match is the latest game
// played between the two users.
export function findLatestGame(
  games: LeagueGame[],
  userAId: string,
  userBId: string,
): LeagueGame | undefined {
  return games.find(
    (game) =>
      (game.blackId === userAId && game.whiteId === userBId) ||
      (game.blackId === userBId && game.whiteId === userAId),
  )
}

// What the matrix cell (row user vs. column user) shows: the latest game
// between them, from the row user's point of view.
export function cellResult(
  games: LeagueGame[],
  rowUserId: string,
  columnUserId: string,
): CellResult | null {
  const game = findLatestGame(games, rowUserId, columnUserId)
  if (!game) return null

  const winner = winnerFromResult(game.result)
  const rowWon =
    (winner === "B" && game.blackId === rowUserId) ||
    (winner === "W" && game.whiteId === rowUserId)

  return { outcome: rowWon ? "win" : "loss", gameId: game.id }
}

// One win or loss per opponent, mirroring the latest-result-per-opponent
// shown in the matrix cells.
export function standings(
  userIds: string[],
  games: LeagueGame[],
): Record<string, { wins: number; losses: number }> {
  const table: Record<string, { wins: number; losses: number }> = {}

  for (const userId of userIds) {
    let wins = 0
    let losses = 0
    for (const opponentId of userIds) {
      if (opponentId === userId) continue
      const cell = cellResult(games, userId, opponentId)
      if (cell?.outcome === "win") wins++
      else if (cell) losses++
    }
    table[userId] = { wins, losses }
  }

  return table
}
