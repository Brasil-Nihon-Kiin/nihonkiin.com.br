"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { db, usersTable } from "@db"
import { getCurrentAdmin } from "@server/auth/session"

// Admins only: marks a user as a player (ranked, can join leagues) or not.
export async function set_player(userId: string, player: boolean): Promise<{ ok: boolean }> {
  if (!(await getCurrentAdmin())) return { ok: false }

  const updated = await db
    .update(usersTable)
    .set({ player })
    .where(eq(usersTable.id, userId))
    .returning({ id: usersTable.id })
  if (updated.length === 0) return { ok: false }

  revalidatePath("/usuario/[username]", "page")
  revalidatePath("/classificacao")
  revalidatePath("/liga")
  return { ok: true }
}
