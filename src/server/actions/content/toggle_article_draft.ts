"use server"

import { eq, not } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { articlesTable, db } from "@db"

import { getContentEditor } from "./auth"

// Flips an article between published and draft. Drafts are admin-only.
export async function toggle_article_draft(formData: FormData) {
  if (!(await getContentEditor())) return

  const id = Number(formData.get("id"))
  if (!Number.isInteger(id)) return

  const [article] = await db
    .update(articlesTable)
    .set({ draft: not(articlesTable.draft) })
    .where(eq(articlesTable.id, id))
    .returning({ slug: articlesTable.slug })

  revalidatePath("/artigos")
  revalidatePath("/calendario")
  revalidatePath("/")
  if (article) revalidatePath(`/artigos/${article.slug}`)
}
