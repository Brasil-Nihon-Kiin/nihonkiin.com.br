"use client"

import { useActionState } from "react"

import { set_rating, type SetRatingState } from "@actions"
import { errorTextClasses, inputClasses, labelClasses, primaryButtonClasses } from "@styles"

const ERRORS: Record<NonNullable<SetRatingState["errorCode"]>, string> = {
  not_authorized: "Só administradores podem alterar o rating.",
  invalid_rating: "Use um número inteiro de 0 a 3000.",
  not_found: "Usuário não encontrado.",
}

// Admin-only control; the server action checks the role again.
export function RatingEditor({ userId, rating }: { userId: string; rating: number }) {
  const [state, action, pending] = useActionState<SetRatingState, FormData>(set_rating, {})

  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="userId" value={userId} />
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Rating</span>
        <input
          name="rating"
          type="number"
          min={0}
          max={3000}
          step={1}
          required
          defaultValue={rating}
          className={`w-32 ${inputClasses}`}
        />
      </label>
      <button type="submit" disabled={pending} className={primaryButtonClasses}>
        {pending ? "Salvando..." : "Salvar rating"}
      </button>
      {state.saved && <p className="text-sm text-green-700">Rating salvo.</p>}
      {state.errorCode && <p className={errorTextClasses}>{ERRORS[state.errorCode]}</p>}
    </form>
  )
}
