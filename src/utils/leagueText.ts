export type LeagueField = "title" | "description"

export type ParsedLeagueText = { ok: true; value: string | null } | { ok: false }

const MAX_TITLE = 120
const MAX_DESCRIPTION = 2000

// Validates the one league field an admin is editing. An empty description
// is allowed (null: the page shows its default text); an empty title is not.
export function parseLeagueText(field: LeagueField, raw: string): ParsedLeagueText {
  const value = raw.trim()
  if (field === "title") {
    return value && value.length <= MAX_TITLE ? { ok: true, value } : { ok: false }
  }
  if (value.length > MAX_DESCRIPTION) return { ok: false }
  return { ok: true, value: value || null }
}
