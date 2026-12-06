import { db, usersTable } from "@db"

// Name, nick and rating only: never expose e-mail or hashes to the league UI.
export async function get_users() {
  return db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      nick: usersTable.nick,
      rating: usersTable.rating,
    })
    .from(usersTable)
    .orderBy(usersTable.name)
}
