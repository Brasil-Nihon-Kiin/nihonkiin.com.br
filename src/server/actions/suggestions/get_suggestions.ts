import { desc } from "drizzle-orm"

import { db, suggestionsTable } from "@db"

export async function get_suggestions() {
  return db.select().from(suggestionsTable).orderBy(desc(suggestionsTable.createdAt))
}
