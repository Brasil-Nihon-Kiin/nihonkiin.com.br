import "dotenv/config"

import { eq } from "drizzle-orm"

import { parseRoleArgs } from "../../utils/roleArgs"
import { db } from "./exports"
import { usersTable } from "./schema"

// Usage: npm run db:roles -- <email> <admin|moderator...> [--remove]
async function main() {
  const args = parseRoleArgs(process.argv.slice(2))
  if (!args.ok) {
    throw new Error(
      "Usage: npm run db:roles -- <email> <admin|moderator...> [--remove]",
    )
  }

  const changes = Object.fromEntries(args.roles.map((role) => [role, args.grant]))
  const updated = await db
    .update(usersTable)
    .set(changes)
    .where(eq(usersTable.email, args.email))
    .returning({ id: usersTable.id })

  if (updated.length === 0) throw new Error(`No user with e-mail ${args.email}`)
  console.log(
    `${args.email}: ${args.grant ? "granted" : "revoked"} ${args.roles.join(", ")}`,
  )
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
