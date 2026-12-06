"use client"

import Link from "next/link"
import { useActionState, useEffect, useRef, useState } from "react"

import {
  add_comment,
  update_comment,
  vote_comment,
  type AddCommentState,
  type UpdateCommentState,
} from "@actions"
import type { CommentView } from "@actions/comments/types"
import { useLocale, useT } from "@i18n/client"
import { INTL_LOCALE, type MessageKey } from "@i18n/messages"
import { errorTextClasses, inputClasses, primaryButtonClasses, secondaryButtonClasses } from "@styles"
import type { VoteSummary, VoteValue } from "@utils"

import { ArticleMarkdown } from "./ArticleMarkdown"

// Each reply level nests a bit further, capped so long chains stay on screen.
const MAX_INDENT_DEPTH = 4
const INDENT_PX = 20

const ERROR_KEYS: Record<string, MessageKey> = {
  empty: "comments.errorEmpty",
  too_long: "comments.errorTooLong",
}

type Viewer = { id: string; hasUsername: boolean } | null

export function ArticleComments({
  articleId,
  initialComments,
  viewer,
}: {
  articleId: number
  initialComments: CommentView[]
  viewer: Viewer
}) {
  const t = useT()
  const [comments, setComments] = useState(initialComments)
  const [replyingTo, setReplyingTo] = useState<number | null>(null)

  const add = (comment: CommentView) => {
    setComments((previous) => [comment, ...previous])
    setReplyingTo(null)
  }
  const replace = (comment: CommentView) =>
    setComments((previous) => previous.map((item) => (item.id === comment.id ? comment : item)))
  const applyVotes = (id: number, summary: VoteSummary) =>
    setComments((previous) => previous.map((item) => (item.id === id ? { ...item, ...summary } : item)))

  const repliesTo = (id: number) =>
    comments
      .filter((comment) => comment.parentId === id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  const canComment = Boolean(viewer?.hasUsername)

  return (
    <section className="mt-10 flex flex-col gap-4 border-t border-black/10 pt-6">
      <h2 className="text-lg font-bold text-black">{t("comments.title")}</h2>

      {!viewer && (
        <p className="text-sm text-black/60">
          <Link href="/entrar" className="underline underline-offset-4">
            {t("comments.signIn")}
          </Link>
        </p>
      )}
      {viewer && !viewer.hasUsername && (
        <p className="text-sm text-black/60">
          <Link href="/conta" className="underline underline-offset-4">
            {t("comments.needUsername")}
          </Link>
        </p>
      )}
      {canComment && <CommentForm articleId={articleId} onSuccess={add} />}

      {comments.length === 0 && <p className="text-sm text-black/60">{t("comments.none")}</p>}

      <div className="flex flex-col gap-4">
        {comments
          .filter((comment) => !comment.parentId)
          .map((comment) => (
            <Thread
              key={comment.id}
              comment={comment}
              depth={0}
              articleId={articleId}
              viewer={viewer}
              canComment={canComment}
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
              repliesTo={repliesTo}
              onAdd={add}
              onUpdated={replace}
              onVoted={applyVotes}
            />
          ))}
      </div>
    </section>
  )
}

type ThreadProps = {
  comment: CommentView
  depth: number
  articleId: number
  viewer: Viewer
  canComment: boolean
  replyingTo: number | null
  setReplyingTo: (id: number | null) => void
  repliesTo: (id: number) => CommentView[]
  onAdd: (comment: CommentView) => void
  onUpdated: (comment: CommentView) => void
  onVoted: (id: number, summary: VoteSummary) => void
}

function Thread(props: ThreadProps) {
  const { comment, depth, articleId, viewer, canComment, replyingTo, setReplyingTo, repliesTo, onAdd } = props
  const replies = repliesTo(comment.id)
  const replying = replyingTo === comment.id

  return (
    <div className="flex flex-col gap-3" style={{ marginLeft: Math.min(depth, MAX_INDENT_DEPTH) * INDENT_PX }}>
      <Comment
        comment={comment}
        isAuthor={viewer?.id === comment.userId}
        canReply={canComment}
        onReplyClick={() => setReplyingTo(replying ? null : comment.id)}
        onUpdated={props.onUpdated}
        onVoted={props.onVoted}
      />
      {replying && (
        <CommentForm
          articleId={articleId}
          parentId={comment.id}
          onSuccess={onAdd}
          onCancel={() => setReplyingTo(null)}
        />
      )}
      {replies.map((reply) => (
        <Thread key={reply.id} {...props} comment={reply} depth={depth + 1} />
      ))}
    </div>
  )
}

function Comment({
  comment,
  isAuthor,
  canReply,
  onReplyClick,
  onUpdated,
  onVoted,
}: {
  comment: CommentView
  isAuthor: boolean
  canReply: boolean
  onReplyClick: () => void
  onUpdated: (comment: CommentView) => void
  onVoted: (id: number, summary: VoteSummary) => void
}) {
  const t = useT()
  const locale = useLocale()
  const [editing, setEditing] = useState(false)

  async function vote(value: VoteValue) {
    const result = await vote_comment(comment.id, value)
    if (!("errorCode" in result)) onVoted(comment.id, result)
  }

  if (editing) {
    return (
      <EditForm
        comment={comment}
        onSaved={(updated) => {
          onUpdated(updated)
          setEditing(false)
        }}
        onCancel={() => setEditing(false)}
      />
    )
  }

  const linkButton = "cursor-pointer text-xs text-black/55 underline underline-offset-4 hover:text-black"

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-black/15 px-4 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold text-black">@{comment.username}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-black/50">
            {new Date(comment.createdAt).toLocaleDateString(INTL_LOCALE[locale], { dateStyle: "medium" })}
            {comment.editedAt && ` (${t("comments.edited")})`}
          </span>
          {isAuthor && (
            <button type="button" onClick={() => setEditing(true)} className={linkButton}>
              {t("comments.edit")}
            </button>
          )}
        </div>
      </div>
      <ArticleMarkdown content={comment.content} className="text-sm text-black/80" boards={false} />
      <div className="flex items-center justify-between">
        {canReply ? (
          <button type="button" onClick={onReplyClick} className={linkButton}>
            {t("comments.reply")}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-0.5">
          {([1, -1] as const).map((value) => {
            const active = comment.myVote === value
            const count = value === 1 ? comment.upvotes : comment.downvotes
            return (
              <button
                key={value}
                type="button"
                onClick={() => vote(value)}
                aria-label={value === 1 ? "Upvote" : "Downvote"}
                aria-pressed={active}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-sm transition ${
                  active
                    ? value === 1
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                    : "text-black/50 hover:bg-black/5"
                }`}
              >
                <span aria-hidden>{value === 1 ? "▲" : "▼"}</span>
                {count}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ErrorLine({ code }: { code?: string }) {
  const t = useT()
  if (!code) return null
  return <p className={errorTextClasses}>{t(ERROR_KEYS[code] ?? "comments.errorGeneric")}</p>
}

function EditForm({
  comment,
  onSaved,
  onCancel,
}: {
  comment: CommentView
  onSaved: (comment: CommentView) => void
  onCancel: () => void
}) {
  const t = useT()
  const [state, action, pending] = useActionState<UpdateCommentState, FormData>(update_comment, {})

  useEffect(() => {
    if (state.comment) onSaved(state.comment)
    // onSaved changes identity every render; only a new result should fire it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.comment])

  return (
    <form action={action} className="flex flex-col gap-2 rounded-lg border border-black/15 p-3">
      <input type="hidden" name="commentId" value={comment.id} />
      <textarea name="content" required rows={3} defaultValue={comment.content} className={inputClasses} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={secondaryButtonClasses}>
          {t("comments.cancel")}
        </button>
        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? t("comments.saving") : t("comments.save")}
        </button>
      </div>
      <ErrorLine code={state.errorCode} />
    </form>
  )
}

function CommentForm({
  articleId,
  parentId,
  onSuccess,
  onCancel,
}: {
  articleId: number
  parentId?: number
  onSuccess: (comment: CommentView) => void
  onCancel?: () => void
}) {
  const t = useT()
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action, pending] = useActionState<AddCommentState, FormData>(add_comment, {})

  useEffect(() => {
    if (state.comment) {
      onSuccess(state.comment)
      formRef.current?.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.comment])

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-2">
      <input type="hidden" name="articleId" value={articleId} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <textarea
        name="content"
        required
        rows={3}
        autoFocus={Boolean(parentId)}
        placeholder={parentId ? t("comments.replyPlaceholder") : t("comments.placeholder")}
        className={inputClasses}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButtonClasses}>
            {t("comments.cancel")}
          </button>
        )}
        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? t("comments.sending") : parentId ? t("comments.submitReply") : t("comments.submit")}
        </button>
      </div>
      <ErrorLine code={state.errorCode} />
    </form>
  )
}
