import { describe, expect, it } from "vitest"

import { countries, countryName } from "./countries"

describe("countryName", () => {
  it("names a country in Portuguese", () => {
    expect(countryName("BR")).toBe("Brasil")
    expect(countryName("JP")).toBe("Japão")
  })

  it("is null for missing or unknown codes", () => {
    expect(countryName(null)).toBeNull()
    expect(countryName("ZZZZ")).toBeNull()
  })
})

describe("countries", () => {
  it("is sorted by Portuguese name and includes Brazil", () => {
    expect(countries.some((country) => country.code === "BR")).toBe(true)
    const names = countries.map((country) => country.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "pt")))
  })
})
