"use server"

import { revalidatePath } from "next/cache"

import { and, eq } from "drizzle-orm"

import { db, leagueUsersTable } from "@db"
import { getCurrentModerator } from "@server/auth/session"

export async function remove_league_user(divisionId: number, userId: string) {
  if (!(await getCurrentModerator())) return

  await db
    .delete(leagueUsersTable)
    .where(
      and(
        eq(leagueUsersTable.divisionId, divisionId),
        eq(leagueUsersTable.userId, userId),
      ),
    )

  revalidatePath("/liga")
}
