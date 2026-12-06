export const ROLES = ["admin", "moderator"] as const
export type Role = (typeof ROLES)[number]

export type RoleArgs =
  | { ok: true; email: string; roles: Role[]; grant: boolean }
  | { ok: false }

// Parses `<email> <role...> [--remove]` for the db:roles script.
export function parseRoleArgs(args: string[]): RoleArgs {
  const [email, ...rest] = args
  if (!email || !email.includes("@")) return { ok: false }

  const grant = !rest.includes("--remove")
  const names = rest.filter((arg) => arg !== "--remove")
  const roles = names.filter((name): name is Role =>
    (ROLES as readonly string[]).includes(name),
  )

  if (roles.length === 0 || roles.length !== names.length) return { ok: false }
  return { ok: true, email, roles, grant }
}
