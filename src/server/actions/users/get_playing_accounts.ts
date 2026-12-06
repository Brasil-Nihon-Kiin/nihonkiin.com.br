import { asc, eq } from "drizzle-orm"

import { db, playingAccountsTable } from "@db"

export async function get_playing_accounts(userId: string) {
  return db
    .select({ server: playingAccountsTable.server, account: playingAccountsTable.account })
    .from(playingAccountsTable)
    .where(eq(playingAccountsTable.userId, userId))
    .orderBy(asc(playingAccountsTable.id))
}
