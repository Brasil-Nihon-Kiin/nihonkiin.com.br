import { and, desc, eq, isNull } from "drizzle-orm"

import { db, passwordResetTokensTable, usersTable } from "@db"

import { hashPassword } from "./password"
import {
  generateResetToken,
  hashResetToken,
  isResetTokenUsable,
  RESET_TOKEN_TTL_MS,
} from "./resetToken"

const THROTTLE_MS = 60 * 1000

export function resetLink(token: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"
  return `${base.replace(/\/$/, "")}/redefinir-senha/${token}`
}

// Creates a fresh token for the user and invalidates the older ones.
// Returns null when the user asked again less than a minute ago.
export async function createPasswordReset(userId: string): Promise<string | null> {
  const [latest] = await db
    .select({ createdAt: passwordResetTokensTable.createdAt })
    .from(passwordResetTokensTable)
    .where(eq(passwordResetTokensTable.userId, userId))
    .orderBy(desc(passwordResetTokensTable.createdAt))
    .limit(1)
  if (latest && Date.now() - latest.createdAt.getTime() < THROTTLE_MS) return null

  await db
    .delete(passwordResetTokensTable)
    .where(
      and(
        eq(passwordResetTokensTable.userId, userId),
        isNull(passwordResetTokensTable.usedAt),
      ),
    )

  const { token, tokenHash } = generateResetToken()
  await db.insert(passwordResetTokensTable).values({
    userId,
    tokenHash,
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  })
  return token
}

export async function findUsableReset(token: string) {
  const [record] = await db
    .select()
    .from(passwordResetTokensTable)
    .where(eq(passwordResetTokensTable.tokenHash, hashResetToken(token)))
    .limit(1)

  return record && isResetTokenUsable(record) ? record : null
}

export async function consumePasswordReset(token: string, newPassword: string) {
  const record = await findUsableReset(token)
  if (!record) return false

  const passwordHash = await hashPassword(newPassword)
  await db.update(usersTable).set({ passwordHash }).where(eq(usersTable.id, record.userId))
  await db
    .update(passwordResetTokensTable)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokensTable.id, record.id))
  return true
}
