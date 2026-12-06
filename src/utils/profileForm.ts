import { countryName } from "./countries"

export type ProfileInput = {
  country: string | null
  ogsLink: string | null
  description: string | null
}

export type ParsedProfile = { ok: true; value: ProfileInput } | { ok: false }

const MAX_DESCRIPTION = 1000

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === "http:" || protocol === "https:"
  } catch {
    return false
  }
}

export function parseProfileForm(data: FormData): ParsedProfile {
  const field = (key: string) => String(data.get(key) ?? "").trim()

  const country = field("country").toUpperCase()
  const ogsLink = field("ogsLink")
  const description = field("description")

  if (description.length > MAX_DESCRIPTION) {
    return { ok: false }
  }
  if (country && !countryName(country)) return { ok: false }
  if (ogsLink && !isHttpUrl(ogsLink)) return { ok: false }

  return {
    ok: true,
    value: {
      country: country || null,
      ogsLink: ogsLink || null,
      description: description || null,
    },
  }
}
