// Parsing for the admin forms that create articles and calendar events.

import { isRecurrence, type Recurrence } from "./recurrence"

const DEFAULT_AUTHOR = "Brasil Nihon Kiin"
// "novo" is the route of the creation form, so an article can't use it.
const RESERVED_SLUGS = new Set(["novo"])
const MAX_TITLE = 200
const MAX_EXCERPT = 500
const MAX_CONTENT = 50_000
const MAX_LOCATION = 200
const MAX_DESCRIPTION = 2000

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === "http:" || protocol === "https:"
  } catch {
    return false
  }
}

function fieldReader(data: FormData) {
  return (key: string) => String(data.get(key) ?? "").trim()
}

export type ArticleInput = {
  title: string
  slug: string
  excerpt: string
  content: string
  author: string
  coverImageUrl: string | null
  draft: boolean
}

export type ParsedArticle = { ok: true; value: ArticleInput } | { ok: false }

export function parseArticleForm(data: FormData): ParsedArticle {
  const field = fieldReader(data)

  const title = field("title")
  const content = field("content")
  const excerpt = field("excerpt")
  const slug = slugify(field("slug") || title)
  const coverImageUrl = field("coverImageUrl")

  if (!title || title.length > MAX_TITLE) return { ok: false }
  if (!content || content.length > MAX_CONTENT) return { ok: false }
  if (excerpt.length > MAX_EXCERPT) return { ok: false }
  if (!slug || RESERVED_SLUGS.has(slug)) return { ok: false }
  if (coverImageUrl && !isHttpUrl(coverImageUrl) && !/^\/api\/images\/[\w-]+$/.test(coverImageUrl)) {
    return { ok: false }
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      content,
      author: field("author") || DEFAULT_AUTHOR,
      coverImageUrl: coverImageUrl || null,
      draft: data.get("draft") === "on",
    },
  }
}

export type EventInput = {
  title: string
  slug: string
  description: string
  location: string | null
  startsAt: Date
  endsAt: Date | null
  articleId: number | null
  recurrence: Recurrence
  recurrenceUntil: Date | null
}

export type ParsedEvent = { ok: true; value: EventInput } | { ok: false }

// <input type="datetime-local"> has no zone. The association is in São Paulo,
// which has been UTC-3 all year since 2019, so read the value that way.
function parseSaoPauloTime(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null
  const date = new Date(`${value}:00-03:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

// The inverse of parseSaoPauloTime, to prefill the edit form.
export function toSaoPauloInput(date: Date | null): string {
  if (!date) return ""
  return new Date(date.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 16)
}

export function parseEventForm(data: FormData): ParsedEvent {
  const field = fieldReader(data)

  const title = field("title")
  const description = field("description")
  const location = field("location")
  const startsAt = parseSaoPauloTime(field("startsAt"))
  const endsAtRaw = field("endsAt")
  const endsAt = endsAtRaw ? parseSaoPauloTime(endsAtRaw) : null
  const articleRaw = field("articleId")

  if (!title || title.length > MAX_TITLE) return { ok: false }
  if (description.length > MAX_DESCRIPTION || location.length > MAX_LOCATION) {
    return { ok: false }
  }
  if (!startsAt) return { ok: false }
  if (endsAtRaw && (!endsAt || endsAt < startsAt)) return { ok: false }
  if (articleRaw && !/^\d+$/.test(articleRaw)) return { ok: false }

  const recurrenceRaw = field("recurrence") || "none"
  if (!isRecurrence(recurrenceRaw)) return { ok: false }
  const untilRaw = field("recurrenceUntil")
  let recurrenceUntil: Date | null = null
  if (recurrenceRaw !== "none" && untilRaw) {
    // A date with no time: the series runs through the end of that day.
    recurrenceUntil = parseSaoPauloTime(`${untilRaw}T23:59`)
    if (!recurrenceUntil || recurrenceUntil < startsAt) return { ok: false }
  }

  const day = field("startsAt").slice(0, 10)
  return {
    ok: true,
    value: {
      title,
      slug: `${slugify(title)}-${day}`,
      description,
      location: location || null,
      startsAt,
      endsAt,
      articleId: articleRaw ? Number(articleRaw) : null,
      recurrence: recurrenceRaw,
      recurrenceUntil,
    },
  }
}
