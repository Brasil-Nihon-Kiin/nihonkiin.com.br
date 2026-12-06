"use server"

import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { parseUsername, type UsernameFailure } from "@utils"

export type UsernameCheck =
  | { status: "available" | "yours" | "taken" | "not_signed_in" }
  | { status: "invalid"; reason: UsernameFailure }

// On-demand availability check while typing. Signed-in users only, so the
// endpoint can't be used to enumerate handles anonymously.
export async function check_username(raw: string): Promise<UsernameCheck> {
  const user = await getCurrentUser()
  if (!user) return { status: "not_signed_in" }

  const parsed = parseUsername(raw)
  if (!parsed.ok) return { status: "invalid", reason: parsed.reason }

  const [owner] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.username, parsed.value))
    .limit(1)

  if (!owner) return { status: "available" }
  return { status: owner.id === user.id ? "yours" : "taken" }
}
