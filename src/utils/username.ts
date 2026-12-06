// The public handle shown on comments. Stored lowercase so uniqueness is
// case-insensitive.

export const USERNAME_MIN = 3
export const USERNAME_MAX = 20

const RESERVED = new Set([
  "admin",
  "administrador",
  "administrator",
  "moderador",
  "moderator",
  "root",
  "suporte",
  "support",
  "nihonkiin",
  "brasilnihonkiin",
])

export type UsernameFailure = "too_short" | "too_long" | "invalid_chars" | "reserved"

export type ParsedUsername =
  | { ok: true; value: string }
  | { ok: false; reason: UsernameFailure }

export function parseUsername(raw: string): ParsedUsername {
  const value = raw.trim().toLowerCase()

  if (value.length < USERNAME_MIN) return { ok: false, reason: "too_short" }
  if (value.length > USERNAME_MAX) return { ok: false, reason: "too_long" }
  if (!/^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(value)) return { ok: false, reason: "invalid_chars" }
  if (RESERVED.has(value)) return { ok: false, reason: "reserved" }
  return { ok: true, value }
}
