"use server"

import { db, suggestionsTable } from "@db"
import { parseSuggestion } from "@utils"

export type SubmitSuggestionState = {
  errorCode?: "invalid_email" | "invalid_description" | "spam"
  sent?: boolean
}

// Open to everyone. A hidden "website" field catches simple bots.
export async function submit_suggestion(
  _prevState: SubmitSuggestionState,
  formData: FormData,
): Promise<SubmitSuggestionState> {
  if (String(formData.get("website") ?? "")) return { errorCode: "spam" }

  const parsed = parseSuggestion(
    String(formData.get("email") ?? ""),
    String(formData.get("description") ?? ""),
  )
  if (!parsed.ok) return { errorCode: parsed.error }

  await db.insert(suggestionsTable).values(parsed.value)
  return { sent: true }
}
