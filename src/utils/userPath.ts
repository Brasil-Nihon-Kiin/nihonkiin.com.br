// Public address of a user's page: the username when set, else the id.
export function userPath(user: { id: string; username: string | null }): string {
  return `/usuario/${user.username ?? user.id}`
}

export const RATING_MAX = 3000

export type ParsedRating = { ok: true; value: number } | { ok: false }

// Ratings are edited by admins as plain whole numbers.
export function parseRating(raw: string): ParsedRating {
  const text = raw.trim()
  if (!/^\d{1,4}$/.test(text)) return { ok: false }
  const value = Number(text)
  return value <= RATING_MAX ? { ok: true, value } : { ok: false }
}
