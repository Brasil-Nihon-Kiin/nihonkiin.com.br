const MAX_DESCRIPTION = 160

function plainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

// Short text for <meta name="description"> and link previews.
export function describeArticle(excerpt: string, content: string): string {
  const text = plainText(excerpt) || plainText(content)
  if (text.length <= MAX_DESCRIPTION) return text

  const cut = text.slice(0, MAX_DESCRIPTION - 1)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}
