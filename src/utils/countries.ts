import { countries as countryCodes } from "country-flag-icons"

export type Country = { code: string; name: string }

const ptNames = new Intl.DisplayNames(["pt"], { type: "region" })

// Not every flag code from country-flag-icons (e.g. "AC", Ascension Island)
// is a region Intl recognizes, so codes it can't name are skipped.
function tryDisplayName(code: string): string | null {
  try {
    return ptNames.of(code) ?? null
  } catch {
    return null
  }
}

export const countries: Country[] = countryCodes
  .map((code) => ({ code, name: tryDisplayName(code) }))
  .filter((country): country is Country => country.name !== null)
  .sort((a, b) => a.name.localeCompare(b.name, "pt"))

export function countryName(code: string | null): string | null {
  if (!code) return null
  return countries.find((country) => country.code === code)?.name ?? null
}
