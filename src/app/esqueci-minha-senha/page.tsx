"use client"

import Link from "next/link"
import { useActionState } from "react"

import {
  request_password_reset,
  type RequestPasswordResetState,
} from "@actions/auth/request_password_reset"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<RequestPasswordResetState, FormData>(
    request_password_reset,
    {},
  )

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Esqueci minha senha</h1>
      {state.sent ? (
        <div className={`flex flex-col gap-2 p-6 ${cardClasses}`}>
          <p className="text-black">
            Se existe uma conta com esse e-mail, enviamos um link para escolher uma nova senha.
          </p>
          <p className="text-sm text-black/60">O link vale por 1 hora. Confira também o spam.</p>
        </div>
      ) : (
        <form action={action} className={`flex flex-col gap-4 p-6 ${cardClasses}`}>
          <label className="flex flex-col gap-1.5">
            <span className={labelClasses}>E-mail</span>
            <input name="email" type="email" required className={inputClasses} />
          </label>
          <button type="submit" disabled={pending} className={primaryButtonClasses}>
            {pending ? "Enviando..." : "Enviar link"}
          </button>
          {state.errorCode && <p className={errorTextClasses}>Informe um e-mail válido.</p>}
        </form>
      )}
      <p className="text-center text-sm text-black/70">
        <Link href="/entrar" className="font-medium text-black underline">
          Voltar para entrar
        </Link>
      </p>
    </main>
  )
}
