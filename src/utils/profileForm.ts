import { countryName } from "./countries"

export type ProfileInput = {
  nick: string
  country: string | null
  ogsLink: string | null
  description: string | null
}

export type ParsedProfile = { ok: true; value: ProfileInput } | { ok: false }

const MAX_NICK = 40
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

  const nick = field("nick")
  const country = field("country").toUpperCase()
  const ogsLink = field("ogsLink")
  const description = field("description")

  if (nick.length > MAX_NICK || description.length > MAX_DESCRIPTION) {
    return { ok: false }
  }
  if (country && !countryName(country)) return { ok: false }
  if (ogsLink && !isHttpUrl(ogsLink)) return { ok: false }

  return {
    ok: true,
    value: {
      nick,
      country: country || null,
      ogsLink: ogsLink || null,
      description: description || null,
    },
  }
}
