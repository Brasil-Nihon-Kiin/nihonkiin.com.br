"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { articlesTable, db } from "@db"
import { parseArticleForm } from "@utils"

import { getContentEditor } from "./auth"

export type SaveArticleState = {
  errorCode?: "not_authorized" | "invalid_fields" | "slug_taken"
}

// Creates an article, or updates one when the form carries its `id`.
export async function save_article(
  _prevState: SaveArticleState,
  formData: FormData,
): Promise<SaveArticleState> {
  if (!(await getContentEditor())) return { errorCode: "not_authorized" }

  const parsed = parseArticleForm(formData)
  if (!parsed.ok) return { errorCode: "invalid_fields" }

  const idRaw = String(formData.get("id") ?? "")
  const id = /^\d+$/.test(idRaw) ? Number(idRaw) : null

  const [clash] = await db
    .select({ id: articlesTable.id })
    .from(articlesTable)
    .where(eq(articlesTable.slug, parsed.value.slug))
  if (clash && clash.id !== id) return { errorCode: "slug_taken" }

  if (id) {
    await db.update(articlesTable).set(parsed.value).where(eq(articlesTable.id, id))
  } else {
    await db.insert(articlesTable).values(parsed.value)
  }

  revalidatePath("/artigos")
  revalidatePath("/")
  redirect(`/artigos/${parsed.value.slug}`)
}
