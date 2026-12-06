export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 200

export type PasswordCheck =
  | { ok: true }
  | { ok: false; error: "too_short" | "too_long" | "mismatch" }

export function validateNewPassword(password: string, confirmation: string): PasswordCheck {
  if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, error: "too_short" }
  if (password.length > MAX_PASSWORD_LENGTH) return { ok: false, error: "too_long" }
  if (password !== confirmation) return { ok: false, error: "mismatch" }
  return { ok: true }
}
