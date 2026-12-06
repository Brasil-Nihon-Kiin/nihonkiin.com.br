import "dotenv/config"

import { eq } from "drizzle-orm"

import { createPasswordReset, resetLink } from "../auth/passwordReset"
import { db } from "./exports"
import { usersTable } from "./schema"

// Usage: npm run db:reset-link -- <email>
// Prints a one-hour password reset link, for when no e-mail provider is set up.
async function main() {
  const email = process.argv[2]
  if (!email) throw new Error("Usage: npm run db:reset-link -- <email>")

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1)
  if (!user) throw new Error(`No user with e-mail ${email}`)

  const token = await createPasswordReset(user.id)
  if (!token) throw new Error("A link was created less than a minute ago; wait and try again.")
  console.log(resetLink(token))
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
