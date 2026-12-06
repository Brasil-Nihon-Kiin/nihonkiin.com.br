export type VoteValue = 1 | -1

export type VoteSummary = {
  upvotes: number
  downvotes: number
  myVote: VoteValue | 0
}

export function summarizeVotes(
  rows: { userId: string; value: number }[],
  currentUserId: string | undefined,
): VoteSummary {
  const mine = currentUserId ? rows.find((row) => row.userId === currentUserId)?.value : 0
  return {
    upvotes: rows.filter((row) => row.value === 1).length,
    downvotes: rows.filter((row) => row.value === -1).length,
    myVote: mine === 1 || mine === -1 ? mine : 0,
  }
}

export const MAX_COMMENT_LENGTH = 2000

export type ParsedComment =
  | { ok: true; value: string }
  | { ok: false; reason: "empty" | "too_long" }

export function parseCommentContent(raw: unknown): ParsedComment {
  const value = String(raw ?? "").trim()
  if (!value) return { ok: false, reason: "empty" }
  if (value.length > MAX_COMMENT_LENGTH) return { ok: false, reason: "too_long" }
  return { ok: true, value }
}
