"use server"

import { revalidatePath } from "next/cache"

import { eq, sql } from "drizzle-orm"

import { db, gamesTable, usersTable } from "@db"
import { getCurrentModerator } from "@server/auth/session"
import { parseGameForm } from "@utils"

export type CreateGameState = {
  errorCode?: "not_authorized" | "invalid_fields"
}

export async function create_game(
  _prevState: CreateGameState,
  formData: FormData,
): Promise<CreateGameState> {
  if (!(await getCurrentModerator())) return { errorCode: "not_authorized" }

  const parsed = parseGameForm(formData)
  if (!parsed.ok) return { errorCode: "invalid_fields" }
  const game = parsed.value

  await db.insert(gamesTable).values(game)

  await db
    .update(usersTable)
    .set({ rating: sql`${usersTable.rating} + ${game.ratingDiffBlack}` })
    .where(eq(usersTable.id, game.blackId))
  await db
    .update(usersTable)
    .set({ rating: sql`${usersTable.rating} + ${game.ratingDiffWhite}` })
    .where(eq(usersTable.id, game.whiteId))

  revalidatePath("/liga")
  return {}
}
