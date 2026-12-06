"use server"

import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { articleCommentsTable, articlesTable, db } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { parseCommentContent } from "@utils"

import type { CommentView } from "./types"

export type AddCommentState = {
  errorCode?: "not_signed_in" | "username_required" | "empty" | "too_long" | "not_found"
  comment?: CommentView
}

export async function add_comment(
  _prevState: AddCommentState,
  formData: FormData,
): Promise<AddCommentState> {
  const user = await getCurrentUser()
  if (!user) return { errorCode: "not_signed_in" }
  // Comments show the website username, so one is needed to comment.
  if (!user.username) return { errorCode: "username_required" }

  const parsed = parseCommentContent(formData.get("content"))
  if (!parsed.ok) return { errorCode: parsed.reason }

  const articleId = Number(formData.get("articleId"))
  if (!Number.isInteger(articleId)) return { errorCode: "not_found" }
  const [article] = await db
    .select({ slug: articlesTable.slug })
    .from(articlesTable)
    .where(eq(articlesTable.id, articleId))
  if (!article) return { errorCode: "not_found" }

  // A reply must point at a comment of the same article.
  const parentRaw = formData.get("parentId")
  let parentId: number | null = null
  if (parentRaw) {
    parentId = Number(parentRaw)
    const [parent] = await db
      .select({ id: articleCommentsTable.id })
      .from(articleCommentsTable)
      .where(and(eq(articleCommentsTable.id, parentId), eq(articleCommentsTable.articleId, articleId)))
    if (!parent) return { errorCode: "not_found" }
  }

  const [inserted] = await db
    .insert(articleCommentsTable)
    .values({ articleId, userId: user.id, parentId, content: parsed.value })
    .returning()

  revalidatePath(`/artigos/${article.slug}`)
  return {
    comment: {
      ...inserted,
      username: user.username,
      upvotes: 0,
      downvotes: 0,
      myVote: 0,
    },
  }
}
