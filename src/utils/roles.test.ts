import { describe, expect, it } from "vitest"

import { canManageRoles, canModerate } from "./roles"

describe("canModerate", () => {
  it("allows moderators and admins", () => {
    expect(canModerate({ moderator: true, admin: false })).toBe(true)
    expect(canModerate({ moderator: false, admin: true })).toBe(true)
    expect(canModerate({ moderator: true, admin: true })).toBe(true)
  })

  it("denies regular users and anonymous visitors", () => {
    expect(canModerate({ moderator: false, admin: false })).toBe(false)
    expect(canModerate(null)).toBe(false)
    expect(canModerate(undefined)).toBe(false)
  })
})

describe("canManageRoles", () => {
  it("is reserved to admins: a moderator can't promote anyone", () => {
    expect(canManageRoles({ moderator: false, admin: true })).toBe(true)
    expect(canManageRoles({ moderator: true, admin: false })).toBe(false)
    expect(canManageRoles(null)).toBe(false)
  })
})
