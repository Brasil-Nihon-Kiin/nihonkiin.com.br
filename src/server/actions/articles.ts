"use server"

import { eq, sql } from "drizzle-orm"

import { articlesTable, db } from "@db"

export async function incrementArticleViews(slug: string) {
  try {
    await db
      .update(articlesTable)
      .set({ views: sql`${articlesTable.views} + 1` })
      .where(eq(articlesTable.slug, slug))
  } catch (error) {
    console.error(error)
  }
}
