import { describe, expect, it } from "vitest"

import { parseRoleArgs } from "./roleArgs"

describe("parseRoleArgs", () => {
  it("grants the roles named after the e-mail", () => {
    expect(parseRoleArgs(["a@b.com", "admin", "moderator"])).toEqual({
      ok: true,
      email: "a@b.com",
      roles: ["admin", "moderator"],
      grant: true,
    })
  })

  it("revokes with --remove", () => {
    expect(parseRoleArgs(["a@b.com", "moderator", "--remove"])).toEqual({
      ok: true,
      email: "a@b.com",
      roles: ["moderator"],
      grant: false,
    })
  })

  it("rejects a missing e-mail, no roles, or unknown roles", () => {
    expect(parseRoleArgs([]).ok).toBe(false)
    expect(parseRoleArgs(["a@b.com"]).ok).toBe(false)
    expect(parseRoleArgs(["a@b.com", "owner"]).ok).toBe(false)
    expect(parseRoleArgs(["not-an-email", "admin"]).ok).toBe(false)
  })
})
