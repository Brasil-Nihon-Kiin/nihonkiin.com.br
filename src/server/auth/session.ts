import { cache } from "react"

import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"
import { canManageRoles, canModerate } from "@utils/roles"

import { auth } from "./config"

export type User = typeof usersTable.$inferSelect

// The signed-in user, read fresh from the database so role changes
// (e.g. `moderator`) apply immediately instead of waiting for the JWT to expire.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await auth()
  if (!session?.user?.id) return null

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, session.user.id))
    .limit(1)

  return user ?? null
})

export async function getCurrentModerator(): Promise<User | null> {
  const user = await getCurrentUser()
  return canModerate(user) ? user : null
}

export async function getCurrentAdmin(): Promise<User | null> {
  const user = await getCurrentUser()
  return canManageRoles(user) ? user : null
}
