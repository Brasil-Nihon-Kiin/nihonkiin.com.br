"use client"

import Link from "next/link"
import { useActionState } from "react"

import { reset_password, type ResetPasswordState } from "@actions/auth/reset_password"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"

const ERRORS = {
  too_short: "A senha deve ter pelo menos 8 caracteres.",
  too_long: "A senha é longa demais.",
  mismatch: "As senhas não são iguais.",
  invalid_token: "Este link expirou ou já foi usado.",
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ResetPasswordState, FormData>(reset_password, {})

  if (state.done) {
    return (
      <div className={`flex flex-col gap-3 p-6 ${cardClasses}`}>
        <p className="text-black">Senha alterada com sucesso.</p>
        <Link href="/entrar" className="font-medium text-black underline">
          Entrar
        </Link>
      </div>
    )
  }

  return (
    <form action={action} className={`flex flex-col gap-4 p-6 ${cardClasses}`}>
      <input type="hidden" name="token" value={token} />
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Nova senha</span>
        <input name="password" type="password" required minLength={8} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Repita a nova senha</span>
        <input name="confirmation" type="password" required minLength={8} className={inputClasses} />
      </label>
      <button type="submit" disabled={pending} className={primaryButtonClasses}>
        {pending ? "Salvando..." : "Salvar nova senha"}
      </button>
      {state.errorCode && <p className={errorTextClasses}>{ERRORS[state.errorCode]}</p>}
    </form>
  )
}
