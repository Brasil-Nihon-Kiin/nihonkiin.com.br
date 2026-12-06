export type GameInput = {
  divisionId: number
  blackId: string
  whiteId: string
  ratingBlack: number
  ratingDiffBlack: number
  ratingWhite: number
  ratingDiffWhite: number
  result: string
  date?: string
  handicapStones?: number
  handicapPoints?: number
  komi?: number
  ogsLink?: string
  aiSenseiLink?: string
  youtubeLink?: string
  twitchLink?: string
  reviewed: boolean
}

export type ParsedGame = { ok: true; value: GameInput } | { ok: false }

function text(data: FormData, key: string): string | undefined {
  return String(data.get(key) ?? "").trim() || undefined
}

function integer(data: FormData, key: string): number | undefined {
  const value = text(data, key)
  if (value === undefined || !/^-?\d+$/.test(value)) return undefined
  return parseInt(value, 10)
}

function decimal(data: FormData, key: string): number | undefined {
  const value = text(data, key)
  if (value === undefined) return undefined
  const number = Number(value)
  return Number.isFinite(number) ? number : undefined
}

export function parseGameForm(data: FormData): ParsedGame {
  const divisionId = integer(data, "divisionId")
  const blackId = text(data, "blackId")
  const whiteId = text(data, "whiteId")
  const ratingBlack = integer(data, "ratingBlack")
  const ratingDiffBlack = integer(data, "ratingDiffBlack")
  const ratingWhite = integer(data, "ratingWhite")
  const ratingDiffWhite = integer(data, "ratingDiffWhite")
  const result = text(data, "result")

  if (
    !divisionId ||
    !blackId ||
    !whiteId ||
    blackId === whiteId ||
    ratingBlack === undefined ||
    ratingDiffBlack === undefined ||
    ratingWhite === undefined ||
    ratingDiffWhite === undefined ||
    !result
  ) {
    return { ok: false }
  }

  return {
    ok: true,
    value: {
      divisionId,
      blackId,
      whiteId,
      ratingBlack,
      ratingDiffBlack,
      ratingWhite,
      ratingDiffWhite,
      result,
      date: text(data, "date"),
      handicapStones: integer(data, "handicapStones"),
      handicapPoints: decimal(data, "handicapPoints"),
      komi: decimal(data, "komi"),
      ogsLink: text(data, "ogsLink"),
      aiSenseiLink: text(data, "aiSenseiLink"),
      youtubeLink: text(data, "youtubeLink"),
      twitchLink: text(data, "twitchLink"),
      reviewed: data.get("reviewed") === "on",
    },
  }
}
