"use client"

import { useActionState, useState } from "react"

import { submit_suggestion, type SubmitSuggestionState } from "@actions/suggestions/submit_suggestion"
import { useT } from "@i18n/client"
import { errorTextClasses, inputClasses, labelClasses, primaryButtonClasses } from "@styles"

export function SuggestionForm() {
  const t = useT()
  const [state, action, pending] = useActionState<SubmitSuggestionState, FormData>(submit_suggestion, {})
  // Controlled, so the text survives the form reset if something is wrong.
  const [email, setEmail] = useState("")
  const [description, setDescription] = useState("")

  if (state.sent) return <p className="text-sm text-emerald-700">{t("contact.suggestionsThanks")}</p>

  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>{t("contact.suggestionsEmail")}</span>
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClasses}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>{t("contact.suggestionsDescription")}</span>
        <textarea
          name="description"
          required
          rows={5}
          maxLength={3000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputClasses}
        />
        <span className="text-xs text-black/50">{t("contact.suggestionsHint")}</span>
      </label>
      {/* Bots fill every field; people never see this one. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? t("contact.suggestionsSending") : t("contact.suggestionsSend")}
      </button>
      {state.errorCode && <p className={errorTextClasses}>{t("contact.suggestionsError")}</p>}
    </form>
  )
}
