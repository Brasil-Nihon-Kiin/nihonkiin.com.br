"use server"

import { revalidatePath } from "next/cache"

import { and, eq } from "drizzle-orm"

import { db, leagueUsersTable, usersTable } from "@db"
import { getCurrentModerator } from "@server/auth/session"

export type AddLeagueUserState = {
  errorCode?: "not_authorized" | "invalid_fields" | "already_in_division"
}

export async function add_league_user(
  _prevState: AddLeagueUserState,
  formData: FormData,
): Promise<AddLeagueUserState> {
  if (!(await getCurrentModerator())) return { errorCode: "not_authorized" }

  const divisionId = parseInt(String(formData.get("divisionId") || ""), 10)
  const userId = String(formData.get("userId") || "").trim()
  if (!divisionId || !userId) return { errorCode: "invalid_fields" }

  const [candidate] = await db
    .select({ player: usersTable.player })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1)
  if (!candidate?.player) return { errorCode: "invalid_fields" }

  const [existing] = await db
    .select()
    .from(leagueUsersTable)
    .where(
      and(
        eq(leagueUsersTable.divisionId, divisionId),
        eq(leagueUsersTable.userId, userId),
      ),
    )
    .limit(1)
  if (existing) return { errorCode: "already_in_division" }

  await db.insert(leagueUsersTable).values({ divisionId, userId })

  revalidatePath("/liga")
  return {}
}
