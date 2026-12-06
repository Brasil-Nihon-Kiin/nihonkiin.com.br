"use client"

import { useActionState, useEffect, useState } from "react"

import { check_username, type UsernameCheck } from "@actions/users/check_username"
import { update_profile, type UpdateProfileState } from "@actions/users/update_profile"
import { CountryPicker } from "./CountryPicker"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"
import { parseUsername, USERNAME_MAX, type UsernameFailure } from "@utils"

type ProfileFormProps = {
  username: string | null
  country: string | null
  state: string | null
  city: string | null
  accounts: { server: string; account: string }[]
  description: string | null
}

const USERNAME_FAILURES: Record<UsernameFailure, string> = {
  too_short: "Use pelo menos 3 caracteres.",
  too_long: "Use no máximo 20 caracteres.",
  invalid_chars: "Use só letras sem acento, números, _ e . (sem ponto no início, no fim ou repetido).",
  reserved: "Esse nome é reservado.",
}

// Checks the handle against the server shortly after the user stops typing.
function UsernameField({ initial }: { initial: string | null }) {
  const [value, setValue] = useState(initial ?? "")
  const [result, setResult] = useState<UsernameCheck | null>(null)

  useEffect(() => {
    const trimmed = value.trim()
    if (!trimmed) return

    // Format problems need no round trip.
    const local = parseUsername(trimmed)
    if (!local.ok) return

    let cancelled = false
    const timer = window.setTimeout(async () => {
      const response = await check_username(trimmed)
      if (!cancelled) setResult(response)
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [value])

  const trimmed = value.trim()
  const local = trimmed ? parseUsername(trimmed) : null
  let message: { text: string; ok: boolean } | null = null
  if (local && !local.ok) message = { text: USERNAME_FAILURES[local.reason], ok: false }
  else if (trimmed && result?.status === "available") message = { text: "Nome de usuário disponível.", ok: true }
  else if (trimmed && result?.status === "yours") message = { text: "Este é o seu nome de usuário atual.", ok: true }
  else if (trimmed && result?.status === "taken") message = { text: "Esse nome de usuário já está em uso.", ok: false }

  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClasses}>Nome de usuário</span>
      <input
        name="username"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          setResult(null)
        }}
        maxLength={USERNAME_MAX}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className={inputClasses}
      />
      <span className={`text-xs ${message ? (message.ok ? "text-emerald-700" : "text-red-700") : "text-black/50"}`}>
        {message?.text ?? "Aparece nos seus comentários. Letras, números, _ e . (3 a 20)."}
      </span>
    </label>
  )
}

export function ProfileForm({ username, country, state: stateInitial, city: cityInitial, accounts: accountsInitial, description }: ProfileFormProps) {
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(
    update_profile,
    {},
  )
  // Controlled, so the text survives the form reset after saving.
  const [region, setRegion] = useState(stateInitial ?? "")
  const [city, setCity] = useState(cityInitial ?? "")
  const [accounts, setAccounts] = useState(accountsInitial)
  const [about, setAbout] = useState(description ?? "")

  return (
    <form action={action} className={`flex flex-col gap-4 p-5 ${cardClasses}`}>
      <h2 className="text-xl font-bold tracking-tight text-black">Perfil</h2>
      <UsernameField initial={username} />
      <div className="flex flex-col gap-1.5">
        <span className={labelClasses}>Contas de jogo</span>
        {accounts.map((entry, index) => (
          <div key={index} className="flex gap-2">
            <input
              name="accountServer"
              aria-label="Servidor"
              placeholder="Servidor (OGS, KGS...)"
              maxLength={40}
              value={entry.server}
              onChange={(event) =>
                setAccounts(accounts.map((row, i) => (i === index ? { ...row, server: event.target.value } : row)))
              }
              className={`w-2/5 ${inputClasses}`}
            />
            <input
              name="accountName"
              aria-label="Conta"
              placeholder="Nome da conta"
              maxLength={60}
              value={entry.account}
              onChange={(event) =>
                setAccounts(accounts.map((row, i) => (i === index ? { ...row, account: event.target.value } : row)))
              }
              className={inputClasses}
            />
            <button
              type="button"
              aria-label="Remover conta"
              title="Remover conta"
              onClick={() => setAccounts(accounts.filter((_, i) => i !== index))}
              className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-lg border border-black/15 text-black/60 transition-colors hover:bg-black/5"
            >
              −
            </button>
          </div>
        ))}
        {accounts.length < 20 && (
          <button
            type="button"
            aria-label="Adicionar conta"
            title="Adicionar conta"
            onClick={() => setAccounts([...accounts, { server: "", account: "" }])}
            className="flex h-9.5 w-9.5 items-center justify-center rounded-lg border border-black/15 text-lg text-black/70 transition-colors hover:bg-black/5"
          >
            +
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <span className={labelClasses}>País</span>
        <CountryPicker initial={country} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Estado</span>
          <input name="state" maxLength={80} value={region} onChange={(event) => setRegion(event.target.value)} className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Cidade</span>
          <input name="city" maxLength={80} value={city} onChange={(event) => setCity(event.target.value)} className={inputClasses} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Sobre você</span>
        <textarea
          name="description"
          value={about}
          onChange={(event) => setAbout(event.target.value)}
          maxLength={1000}
          rows={5}
          className={inputClasses}
        />
        <span className="text-xs text-black/50">
          Aceita Markdown: **negrito**, *itálico*, [texto](link), listas.
        </span>
      </label>
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Salvar"}
      </button>
      {state.saved && <p className="text-sm text-emerald-700">Perfil salvo.</p>}
      {state.errorCode && (
        <p className={errorTextClasses}>
          {state.errorCode === "not_signed_in"
            ? "Entre na sua conta para salvar."
            : state.errorCode === "username_taken"
              ? "Esse nome de usuário já está em uso."
              : state.errorCode === "invalid_username"
                ? "Nome de usuário inválido."
                : "Confira os campos e tente de novo."}
        </p>
      )}
    </form>
  )
}
