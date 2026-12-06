import crypto from "node:crypto"

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hour

export function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

// Only the hash is stored, so a database leak doesn't hand out working links.
export function generateResetToken() {
  const token = crypto.randomBytes(32).toString("base64url")
  return { token, tokenHash: hashResetToken(token) }
}

export function isResetTokenUsable(
  record: { expiresAt: Date; usedAt: Date | null },
  now: Date = new Date(),
): boolean {
  return record.usedAt === null && record.expiresAt.getTime() > now.getTime()
}
