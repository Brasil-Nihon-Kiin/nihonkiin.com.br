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
