import { eq, inArray } from "drizzle-orm"

import { articleCommentsTable, commentVotesTable, db, usersTable } from "@db"
import { summarizeVotes } from "@utils"

import type { CommentView } from "./types"

// Not a server action (no "use server"): called from server components only.
export async function getArticleComments(
  articleId: number,
  viewerId: string | undefined,
): Promise<CommentView[]> {
  const rows = await db
    .select({
      id: articleCommentsTable.id,
      articleId: articleCommentsTable.articleId,
      userId: articleCommentsTable.userId,
      parentId: articleCommentsTable.parentId,
      content: articleCommentsTable.content,
      createdAt: articleCommentsTable.createdAt,
      editedAt: articleCommentsTable.editedAt,
      username: usersTable.username,
      name: usersTable.name,
    })
    .from(articleCommentsTable)
    .innerJoin(usersTable, eq(articleCommentsTable.userId, usersTable.id))
    .where(eq(articleCommentsTable.articleId, articleId))
    .orderBy(articleCommentsTable.createdAt)

  if (rows.length === 0) return []

  const votes = await db
    .select({
      commentId: commentVotesTable.commentId,
      userId: commentVotesTable.userId,
      value: commentVotesTable.value,
    })
    .from(commentVotesTable)
    .where(
      inArray(
        commentVotesTable.commentId,
        rows.map((row) => row.id),
      ),
    )

  return rows
    .map(({ username, name, ...row }) => ({
      ...row,
      // Comments can only be written with a username; the name is a fallback
      // for any comment that predates a username being removed.
      username: username ?? name,
      ...summarizeVotes(
        votes.filter((vote) => vote.commentId === row.id),
        viewerId,
      ),
    }))
    .reverse()
}
