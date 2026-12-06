import { desc, eq } from "drizzle-orm"

import { db, leagueUsersTable, usersTable } from "@db"

export async function get_division_roster(divisionId: number) {
  return db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      name: usersTable.name,
      nick: usersTable.nick,
      rating: usersTable.rating,
      ogsLink: usersTable.ogsLink,
      country: usersTable.country,
    })
    .from(leagueUsersTable)
    .innerJoin(usersTable, eq(leagueUsersTable.userId, usersTable.id))
    .where(eq(leagueUsersTable.divisionId, divisionId))
    .orderBy(desc(usersTable.rating))
}
