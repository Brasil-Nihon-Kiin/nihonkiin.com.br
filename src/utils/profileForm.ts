import { countryName } from "./countries"

export type PlayingAccount = { server: string; account: string }

export type ProfileInput = {
  country: string | null
  state: string | null
  city: string | null
  description: string | null
  accounts: PlayingAccount[]
}

export type ParsedProfile = { ok: true; value: ProfileInput } | { ok: false }

const MAX_DESCRIPTION = 1000
const MAX_PLACE = 80
const MAX_ACCOUNTS = 20
const MAX_SERVER = 40
const MAX_ACCOUNT = 60

// The form sends the rows as two parallel lists, accountServer and accountName.
function parseAccounts(data: FormData): PlayingAccount[] | null {
  const servers = data.getAll("accountServer").map((value) => String(value).trim())
  const names = data.getAll("accountName").map((value) => String(value).trim())
  if (servers.length !== names.length) return null

  const accounts: PlayingAccount[] = []
  for (let i = 0; i < servers.length; i++) {
    const server = servers[i]
    const account = names[i]
    if (!server && !account) continue
    if (!server || !account) return null
    if (server.length > MAX_SERVER || account.length > MAX_ACCOUNT) return null
    accounts.push({ server, account })
  }
  return accounts.length > MAX_ACCOUNTS ? null : accounts
}

export function parseProfileForm(data: FormData): ParsedProfile {
  const field = (key: string) => String(data.get(key) ?? "").trim()

  const country = field("country").toUpperCase()
  const state = field("state")
  const city = field("city")
  const description = field("description")
  const accounts = parseAccounts(data)

  if (description.length > MAX_DESCRIPTION) return { ok: false }
  if (state.length > MAX_PLACE || city.length > MAX_PLACE) return { ok: false }
  if (country && !countryName(country)) return { ok: false }
  if (!accounts) return { ok: false }

  return {
    ok: true,
    value: {
      country: country || null,
      state: state || null,
      city: city || null,
      description: description || null,
      accounts,
    },
  }
}
