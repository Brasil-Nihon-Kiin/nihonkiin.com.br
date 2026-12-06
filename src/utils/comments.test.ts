import { describe, expect, it } from "vitest"

import { parseCommentContent, summarizeVotes } from "./comments"

describe("summarizeVotes", () => {
  const rows = [
    { userId: "a", value: 1 },
    { userId: "b", value: 1 },
    { userId: "c", value: -1 },
  ]

  it("counts up and down votes", () => {
    expect(summarizeVotes(rows, undefined)).toEqual({ upvotes: 2, downvotes: 1, myVote: 0 })
  })

  it("reports the current user's own vote", () => {
    expect(summarizeVotes(rows, "c").myVote).toBe(-1)
    expect(summarizeVotes(rows, "a").myVote).toBe(1)
    expect(summarizeVotes(rows, "zzz").myVote).toBe(0)
  })

  it("handles no votes", () => {
    expect(summarizeVotes([], "a")).toEqual({ upvotes: 0, downvotes: 0, myVote: 0 })
  })
})

describe("parseCommentContent", () => {
  it("trims the text", () => {
    expect(parseCommentContent("  oi  ")).toEqual({ ok: true, value: "oi" })
  })

  it("rejects empty or whitespace-only comments", () => {
    expect(parseCommentContent("   \n ")).toEqual({ ok: false, reason: "empty" })
    expect(parseCommentContent(null)).toEqual({ ok: false, reason: "empty" })
  })

  it("rejects comments over 2000 characters", () => {
    expect(parseCommentContent("a".repeat(2001))).toEqual({ ok: false, reason: "too_long" })
    expect(parseCommentContent("a".repeat(2000)).ok).toBe(true)
  })
})
