import "dotenv/config"

import { eq } from "drizzle-orm"

import { db } from "./exports"
import { usersTable } from "./schema"

// Usage: npm run db:moderator -- someone@example.com [--remove]
async function main() {
  const [email, flag] = process.argv.slice(2)
  if (!email) throw new Error("Usage: npm run db:moderator -- <email> [--remove]")

  const moderator = flag !== "--remove"
  const updated = await db
    .update(usersTable)
    .set({ moderator })
    .where(eq(usersTable.email, email))
    .returning({ id: usersTable.id })

  if (updated.length === 0) throw new Error(`No user with e-mail ${email}`)
  console.log(`${email} is ${moderator ? "now" : "no longer"} a moderator`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
