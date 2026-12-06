// The OGS (online-go.com) profile link is the source of a user's nickname, so
// people don't have to type it twice. Profile URLs come in two shapes:
//   https://online-go.com/player/<id>/<name>   (has the name)
//   https://online-go.com/user/view/<id>        (id only)

const OGS_HOSTS = new Set(["online-go.com", "www.online-go.com"])

function ogsPath(link: string | null | undefined): string[] | null {
  if (!link) return null
  try {
    const url = new URL(link)
    if (!OGS_HOSTS.has(url.hostname)) return null
    return url.pathname.split("/").filter(Boolean)
  } catch {
    return null
  }
}

export function ogsPlayerId(link: string | null | undefined): number | null {
  const parts = ogsPath(link)
  if (!parts) return null

  const raw =
    parts[0] === "player" ? parts[1] : parts[0] === "user" && parts[1] === "view" ? parts[2] : null
  return raw && /^\d+$/.test(raw) ? Number(raw) : null
}

export function ogsNickFromLink(link: string | null | undefined): string | null {
  const parts = ogsPath(link)
  if (!parts || parts[0] !== "player" || !parts[2]) return null
  try {
    return decodeURIComponent(parts[2])
  } catch {
    return null
  }
}
