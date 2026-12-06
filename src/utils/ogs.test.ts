import { describe, expect, it } from "vitest"

import { ogsNickFromLink, ogsPlayerId } from "./ogs"

describe("ogsNickFromLink", () => {
  it("reads the name from /player/<id>/<name>", () => {
    expect(ogsNickFromLink("https://online-go.com/player/123456/fanaro/")).toBe("fanaro")
    expect(ogsNickFromLink("https://online-go.com/player/123456/fanaro")).toBe("fanaro")
  })

  it("decodes percent-escapes", () => {
    expect(ogsNickFromLink("https://online-go.com/player/1/jo%C3%A3o")).toBe("joão")
  })

  it("has no name in the old /user/view/<id> format", () => {
    expect(ogsNickFromLink("https://online-go.com/user/view/123456")).toBeNull()
  })

  it("ignores other hosts and garbage", () => {
    expect(ogsNickFromLink("https://example.com/player/1/x")).toBeNull()
    expect(ogsNickFromLink("not a url")).toBeNull()
    expect(ogsNickFromLink(null)).toBeNull()
  })
})

describe("ogsPlayerId", () => {
  it("reads the id from both URL formats", () => {
    expect(ogsPlayerId("https://online-go.com/player/123456/fanaro/")).toBe(123456)
    expect(ogsPlayerId("https://online-go.com/user/view/123456")).toBe(123456)
  })

  it("is null when there is no numeric id", () => {
    expect(ogsPlayerId("https://online-go.com/player/abc")).toBeNull()
    expect(ogsPlayerId("https://example.com/player/1")).toBeNull()
  })
})
