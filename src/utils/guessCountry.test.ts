import { describe, expect, it } from "vitest"

import { guessCountry } from "./guessCountry"

describe("guessCountry", () => {
  it("says Brazil for Brazilian time zones", () => {
    expect(guessCountry({ timeZone: "America/Sao_Paulo", languages: ["en-US"] })).toBe("BR")
    expect(guessCountry({ timeZone: "America/Manaus", languages: [] })).toBe("BR")
  })

  it("says Brazil when the browser is set to Brazilian Portuguese", () => {
    expect(guessCountry({ timeZone: "Europe/Lisbon", languages: ["pt-BR", "en"] })).toBe("BR")
  })

  it("has no guess elsewhere", () => {
    expect(guessCountry({ timeZone: "Asia/Tokyo", languages: ["ja-JP"] })).toBeNull()
    expect(guessCountry({ timeZone: "Europe/Lisbon", languages: ["pt-PT"] })).toBeNull()
  })
})
