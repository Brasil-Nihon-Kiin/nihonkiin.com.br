"use server"

import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"
import { createPasswordReset, resetLink } from "@server/auth/passwordReset"
import { sendEmail } from "@server/email"

export type RequestPasswordResetState = { sent?: boolean; errorCode?: "invalid_fields" }

// Always answers the same way, so the form can't be used to find out which
// e-mails have an account.
export async function request_password_reset(
  _prevState: RequestPasswordResetState,
  formData: FormData,
): Promise<RequestPasswordResetState> {
  const email = String(formData.get("email") || "").trim().toLowerCase()
  if (!email.includes("@")) return { errorCode: "invalid_fields" }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1)
  if (user) {
    const token = await createPasswordReset(user.id)
    if (token) {
      await sendEmail(
        user.email,
        "Redefinição de senha — Brasil Nihon Kiin",
        `Olá, ${user.name}!\n\nPara escolher uma nova senha, acesse o link abaixo (vale por 1 hora):\n${resetLink(token)}\n\nSe você não pediu isso, ignore este e-mail.`,
      )
    }
  }

  return { sent: true }
}
