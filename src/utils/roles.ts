type Roles = { moderator: boolean; admin: boolean }

// Admins have every moderator power, so they never need both flags to manage
// a league. Only admins can change other people's roles.
export function canModerate(user: Roles | null | undefined): boolean {
  return Boolean(user && (user.moderator || user.admin))
}

export function canManageRoles(user: Roles | null | undefined): boolean {
  return Boolean(user?.admin)
}

// Articles and calendar events are edited by admins only.
export function canEditContent(user: Roles | null | undefined): boolean {
  return Boolean(user?.admin)
}
