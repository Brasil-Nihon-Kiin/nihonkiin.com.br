"use server"

import { consumePasswordReset } from "@server/auth/passwordReset"
import { validateNewPassword } from "@utils/passwordForm"

export type ResetPasswordState = {
  done?: boolean
  errorCode?: "too_short" | "too_long" | "mismatch" | "invalid_token"
}

export async function reset_password(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const token = String(formData.get("token") || "")
  const password = String(formData.get("password") || "")
  const confirmation = String(formData.get("confirmation") || "")

  const check = validateNewPassword(password, confirmation)
  if (!check.ok) return { errorCode: check.error }

  const ok = await consumePasswordReset(token, password)
  return ok ? { done: true } : { errorCode: "invalid_token" }
}
