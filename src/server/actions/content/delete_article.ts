"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { articlesTable, db, eventsTable } from "@db"

import { getContentEditor } from "./auth"

export async function delete_article(formData: FormData) {
  if (!(await getContentEditor())) return

  const id = Number(formData.get("id"))
  if (!Number.isInteger(id)) return

  // Events that pointed at the article keep existing, just without the link.
  await db.update(eventsTable).set({ articleId: null }).where(eq(eventsTable.articleId, id))
  await db.delete(articlesTable).where(eq(articlesTable.id, id))

  revalidatePath("/artigos")
  revalidatePath("/calendario")
  revalidatePath("/")
  redirect("/artigos")
}
