"use server"

import { and, desc, eq, or } from "drizzle-orm"

import { db, gamesTable } from "@db"
import { getCurrentModerator } from "@server/auth/session"

export async function get_games_between(
  divisionId: number,
  userAId: string,
  userBId: string,
) {
  if (!(await getCurrentModerator())) return []

  return db
    .select()
    .from(gamesTable)
    .where(
      and(
        eq(gamesTable.divisionId, divisionId),
        or(
          and(eq(gamesTable.blackId, userAId), eq(gamesTable.whiteId, userBId)),
          and(eq(gamesTable.blackId, userBId), eq(gamesTable.whiteId, userAId)),
        ),
      ),
    )
    .orderBy(desc(gamesTable.date), desc(gamesTable.id))
}
