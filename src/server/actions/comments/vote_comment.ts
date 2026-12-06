"use server"

import { and, eq } from "drizzle-orm"

import { articleCommentsTable, commentVotesTable, db } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { summarizeVotes, type VoteSummary } from "@utils"

// Voting the same way twice removes the vote; the other way switches it.
export async function vote_comment(
  commentId: number,
  value: number,
): Promise<VoteSummary | { errorCode: "not_signed_in" | "invalid" }> {
  const user = await getCurrentUser()
  if (!user) return { errorCode: "not_signed_in" }
  if ((value !== 1 && value !== -1) || !Number.isInteger(commentId)) return { errorCode: "invalid" }

  const [comment] = await db
    .select({ id: articleCommentsTable.id })
    .from(articleCommentsTable)
    .where(eq(articleCommentsTable.id, commentId))
  if (!comment) return { errorCode: "invalid" }

  const [existing] = await db
    .select()
    .from(commentVotesTable)
    .where(and(eq(commentVotesTable.commentId, commentId), eq(commentVotesTable.userId, user.id)))

  if (existing && existing.value === value) {
    await db.delete(commentVotesTable).where(eq(commentVotesTable.id, existing.id))
  } else if (existing) {
    await db.update(commentVotesTable).set({ value }).where(eq(commentVotesTable.id, existing.id))
  } else {
    await db.insert(commentVotesTable).values({ commentId, userId: user.id, value })
  }

  const votes = await db
    .select({ userId: commentVotesTable.userId, value: commentVotesTable.value })
    .from(commentVotesTable)
    .where(eq(commentVotesTable.commentId, commentId))

  return summarizeVotes(votes, user.id)
}
