import type { VoteSummary } from "@utils"

export type CommentView = VoteSummary & {
  id: number
  articleId: number
  userId: string
  parentId: number | null
  content: string
  createdAt: Date
  editedAt: Date | null
  // The author's public handle.
  username: string
}
