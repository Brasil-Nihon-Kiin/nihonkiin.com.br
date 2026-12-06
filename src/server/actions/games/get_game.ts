import { eq } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"

import { db, gamesTable, usersTable } from "@db"

export async function get_game(id: number) {
  const black = alias(usersTable, "black")
  const white = alias(usersTable, "white")

  const [game] = await db
    .select({
      game: gamesTable,
      blackName: black.name,
      whiteName: white.name,
    })
    .from(gamesTable)
    .innerJoin(black, eq(gamesTable.blackId, black.id))
    .innerJoin(white, eq(gamesTable.whiteId, white.id))
    .where(eq(gamesTable.id, id))

  return game ?? null
}
