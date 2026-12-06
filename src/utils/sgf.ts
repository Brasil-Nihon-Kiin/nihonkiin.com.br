const MAX_SGF_LENGTH = 200_000

// What the board viewer should load for the body of an ```sgf block: inline
// SGF text becomes a data URL (the viewer fetches its source); an https link
// is used as is. Anything else is refused.
export function sgfSource(raw: string): string | null {
  const text = raw.trim()
  if (!text || text.length > MAX_SGF_LENGTH) return null
  if (text.startsWith("(")) {
    return `data:application/x-go-sgf;charset=utf-8,${encodeURIComponent(text)}`
  }
  if (/^https:\/\/\S+$/.test(text)) return text
  return null
}

const INFO_PROPS = ["PB", "PW", "BR", "WR", "BT", "WT", "GN", "EV", "RO", "PC", "DT", "RE", "KM", "HA", "TM", "GC", "SO", "ON"]

// Whether the game's root node carries any info worth showing (players, name,
// date, result...). Only inline SGF can be checked; for a link we can't tell,
// so the info bar is kept.
export function sgfHasInfo(raw: string): boolean {
  return rootHasAny(raw, INFO_PROPS)
}

// Whether there is anything for the panel under the players: komi, date,
// event, result or a comment on the root node.
export function sgfHasDetails(raw: string): boolean {
  return rootHasAny(raw, ["KM", "DT", "EV", "RE", "C"])
}

function rootHasAny(raw: string, props: string[]): boolean {
  const text = raw.trim()
  if (!text.startsWith("(")) return true
  // The root node is everything up to the first move (the second ";").
  const root = text.slice(text.indexOf(";") + 1).split(";")[0]
  return props.some((prop) => new RegExp(`(?:^|[\\]\\s])${prop}\\[[^\\]]*[^\\]\\s]`).test(root))
}
