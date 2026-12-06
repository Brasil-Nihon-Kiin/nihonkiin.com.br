import { eq, or } from "drizzle-orm"

import { db, usersTable } from "@db"

// `key` is a username or, for users without one, the id.
export async function get_public_user(key: string) {
  const [user] = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      name: usersTable.name,
      nick: usersTable.nick,
      rating: usersTable.rating,
      player: usersTable.player,
      country: usersTable.country,
      description: usersTable.description,
      state: usersTable.state,
      city: usersTable.city,
      avatarId: usersTable.avatarId,
    })
    .from(usersTable)
    .where(or(eq(usersTable.username, key.toLowerCase()), eq(usersTable.id, key)))

  return user ?? null
}
