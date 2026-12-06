"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { articleCommentsTable, articlesTable, commentVotesTable, db } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { parseCommentContent, summarizeVotes } from "@utils"

import type { CommentView } from "./types"

export type UpdateCommentState = {
  errorCode?: "not_signed_in" | "empty" | "too_long" | "not_authorized"
  comment?: CommentView
}

// Only the author can edit a comment.
export async function update_comment(
  _prevState: UpdateCommentState,
  formData: FormData,
): Promise<UpdateCommentState> {
  const user = await getCurrentUser()
  if (!user) return { errorCode: "not_signed_in" }

  const parsed = parseCommentContent(formData.get("content"))
  if (!parsed.ok) return { errorCode: parsed.reason }

  const commentId = Number(formData.get("commentId"))
  const [existing] = await db
    .select()
    .from(articleCommentsTable)
    .where(eq(articleCommentsTable.id, commentId))
  if (!existing || existing.userId !== user.id) return { errorCode: "not_authorized" }

  const [updated] = await db
    .update(articleCommentsTable)
    .set({ content: parsed.value, editedAt: new Date() })
    .where(eq(articleCommentsTable.id, commentId))
    .returning()

  const votes = await db
    .select({ userId: commentVotesTable.userId, value: commentVotesTable.value })
    .from(commentVotesTable)
    .where(eq(commentVotesTable.commentId, commentId))

  const [article] = await db
    .select({ slug: articlesTable.slug })
    .from(articlesTable)
    .where(eq(articlesTable.id, updated.articleId))
  if (article) revalidatePath(`/artigos/${article.slug}`)

  return {
    comment: { ...updated, username: user.username ?? user.name, ...summarizeVotes(votes, user.id) },
  }
}
