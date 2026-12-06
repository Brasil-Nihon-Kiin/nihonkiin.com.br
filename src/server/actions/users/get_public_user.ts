import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"

export async function get_public_user(id: string) {
  const [user] = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      nick: usersTable.nick,
      rating: usersTable.rating,
      country: usersTable.country,
      description: usersTable.description,
      ogsLink: usersTable.ogsLink,
    })
    .from(usersTable)
    .where(eq(usersTable.id, id))

  return user ?? null
}
