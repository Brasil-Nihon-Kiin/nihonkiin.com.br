"use server"

import { revalidatePath } from "next/cache"

import { eq } from "drizzle-orm"

import { db, leaguesTable } from "@db"
import { getCurrentModerator } from "@server/auth/session"
import { parseLeagueText, type LeagueField } from "@utils"

export type UpdateLeagueResult = { ok: boolean }

// Saves the title or the description of a league (moderators only).
export async function update_league(
  leagueId: number,
  field: LeagueField,
  raw: string,
): Promise<UpdateLeagueResult> {
  if (!(await getCurrentModerator())) return { ok: false }
  if (field !== "title" && field !== "description") return { ok: false }

  const parsed = parseLeagueText(field, raw)
  if (!parsed.ok) return { ok: false }

  await db
    .update(leaguesTable)
    .set(field === "title" ? { title: parsed.value ?? "" } : { description: parsed.value })
    .where(eq(leaguesTable.id, leagueId))

  revalidatePath("/liga")
  return { ok: true }
}
