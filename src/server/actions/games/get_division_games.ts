import { desc, eq } from "drizzle-orm"

import { db, gamesTable } from "@db"

// Newest first: the league table reads the latest result per opponent.
export async function get_division_games(divisionId: number) {
  return db
    .select({
      id: gamesTable.id,
      blackId: gamesTable.blackId,
      whiteId: gamesTable.whiteId,
      result: gamesTable.result,
    })
    .from(gamesTable)
    .where(eq(gamesTable.divisionId, divisionId))
    .orderBy(desc(gamesTable.date), desc(gamesTable.id))
}
