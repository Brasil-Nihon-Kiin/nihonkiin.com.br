export const SUGGESTION_MAX = 3000

export type ParsedSuggestion =
  | { ok: true; value: { email: string; description: string } }
  | { ok: false; error: "invalid_email" | "invalid_description" }

// A suggestion from the About page: an e-mail to answer to and a Markdown text.
export function parseSuggestion(emailRaw: string, descriptionRaw: string): ParsedSuggestion {
  const email = emailRaw.trim().toLowerCase()
  const description = descriptionRaw.trim()
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "invalid_email" }
  }
  if (!description || description.length > SUGGESTION_MAX) {
    return { ok: false, error: "invalid_description" }
  }
  return { ok: true, value: { email, description } }
}
