"use client"

import { useActionState, useState } from "react"

import { add_league_user, type AddLeagueUserState } from "@actions/leagues/add_league_user"
import { create_division, type CreateDivisionState } from "@actions/leagues/create_division"
import { create_league, type CreateLeagueState } from "@actions/leagues/create_league"
import { create_game, type CreateGameState } from "@actions/games/create_game"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"

import type { RosterUser } from "./LeagueTable"

const ERRORS: Record<string, string> = {
  not_authorized: "Você não tem permissão para fazer isso.",
  invalid_fields: "Confira os campos e tente de novo.",
  already_in_division: "Esse usuário já está nessa divisão.",
}

function FormError({ code }: { code?: string }) {
  if (!code) return null
  return <p className={errorTextClasses}>{ERRORS[code] ?? "Algo deu errado."}</p>
}

export function CreateLeagueForm() {
  const [state, action, pending] = useActionState<CreateLeagueState, FormData>(create_league, {})
  return (
    <form action={action} className={`flex flex-col gap-3 p-4 ${cardClasses}`}>
      <h2 className="text-lg font-bold">Criar liga</h2>
      <div className="flex flex-wrap gap-3">
        <input name="title" required placeholder="Título" className={`flex-1 ${inputClasses}`} />
        <input name="startDate" type="date" className={`w-auto ${inputClasses}`} />
        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? "Criando..." : "Criar"}
        </button>
      </div>
      <FormError code={state.errorCode} />
    </form>
  )
}

export function CreateDivisionForm({ leagueId }: { leagueId: number }) {
  const [state, action, pending] = useActionState<CreateDivisionState, FormData>(create_division, {})
  return (
    <form action={action} className={`flex flex-col gap-3 p-4 ${cardClasses}`}>
      <h2 className="text-lg font-bold">Criar divisão</h2>
      <input type="hidden" name="leagueId" value={leagueId} />
      <div className="flex gap-3">
        <input name="title" required placeholder="Ex.: S, A, B..." className={`flex-1 ${inputClasses}`} />
        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? "Criando..." : "Criar"}
        </button>
      </div>
      <FormError code={state.errorCode} />
    </form>
  )
}

export function AddUserForm({
  divisions,
  allUsers,
}: {
  divisions: { id: number; title: string }[]
  allUsers: { id: string; name: string; nick: string }[]
}) {
  const [state, action, pending] = useActionState<AddLeagueUserState, FormData>(add_league_user, {})
  return (
    <form action={action} className={`flex flex-col gap-3 p-4 ${cardClasses}`}>
      <h2 className="text-lg font-bold">Adicionar usuário à divisão</h2>
      <div className="flex flex-wrap gap-3">
        <select name="divisionId" required defaultValue="" className={`w-auto ${inputClasses}`}>
          <option value="" disabled>
            Divisão
          </option>
          {divisions.map((division) => (
            <option key={division.id} value={division.id}>
              {division.title}
            </option>
          ))}
        </select>
        <select name="userId" required defaultValue="" className={`flex-1 ${inputClasses}`}>
          <option value="" disabled>
            Usuário
          </option>
          {allUsers.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
              {user.nick ? ` (${user.nick})` : ""}
            </option>
          ))}
        </select>
        <button type="submit" disabled={pending} className={primaryButtonClasses}>
          {pending ? "Adicionando..." : "Adicionar"}
        </button>
      </div>
      <FormError code={state.errorCode} />
    </form>
  )
}

export function AddGameForm({
  divisionId,
  roster,
  prefillBlackId,
  prefillWhiteId,
}: {
  divisionId: number
  roster: RosterUser[]
  prefillBlackId?: string
  prefillWhiteId?: string
}) {
  const [state, action, pending] = useActionState<CreateGameState, FormData>(create_game, {})
  const [blackId, setBlackId] = useState(prefillBlackId ?? "")
  const [whiteId, setWhiteId] = useState(prefillWhiteId ?? "")
  // Re-sync when a table cell is clicked ("adjust state while rendering").
  const [lastPrefill, setLastPrefill] = useState(`${prefillBlackId}/${prefillWhiteId}`)
  if (lastPrefill !== `${prefillBlackId}/${prefillWhiteId}`) {
    setLastPrefill(`${prefillBlackId}/${prefillWhiteId}`)
    setBlackId(prefillBlackId ?? "")
    setWhiteId(prefillWhiteId ?? "")
  }

  const ratingOf = (id: string) => roster.find((user) => user.id === id)?.rating ?? 0
  const userSelect = (name: string, value: string, onChange: (value: string) => void) => (
    <select
      name={name}
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={inputClasses}
    >
      <option value="" disabled>
        Selecione
      </option>
      {roster.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name}
        </option>
      ))}
    </select>
  )

  return (
    <form action={action} className={`flex flex-col gap-4 p-4 ${cardClasses}`}>
      <h2 className="text-lg font-bold">Adicionar partida</h2>
      <input type="hidden" name="divisionId" value={divisionId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Preto</span>
          {userSelect("blackId", blackId, setBlackId)}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Branco</span>
          {userSelect("whiteId", whiteId, setWhiteId)}
        </label>
        {/* key remounts the inputs so the default follows the chosen user */}
        <label key={`rb-${blackId}`} className="flex flex-col gap-1.5">
          <span className={labelClasses}>Rating do preto</span>
          <input name="ratingBlack" type="number" required defaultValue={ratingOf(blackId)} className={inputClasses} />
        </label>
        <label key={`rw-${whiteId}`} className="flex flex-col gap-1.5">
          <span className={labelClasses}>Rating do branco</span>
          <input name="ratingWhite" type="number" required defaultValue={ratingOf(whiteId)} className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Variação do preto</span>
          <input name="ratingDiffBlack" type="number" required className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Variação do branco</span>
          <input name="ratingDiffWhite" type="number" required className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Resultado (ex.: B+3.5, W+R)</span>
          <input name="result" required className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Data</span>
          <input name="date" type="date" className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Pedras de handicap</span>
          <input name="handicapStones" type="number" min={0} className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Komi</span>
          <input name="komi" type="number" step="0.5" className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Link da OGS</span>
          <input name="ogsLink" type="url" className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Link do AI Sensei</span>
          <input name="aiSenseiLink" type="url" className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Link do YouTube</span>
          <input name="youtubeLink" type="url" className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Link da Twitch</span>
          <input name="twitchLink" type="url" className={inputClasses} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input name="reviewed" type="checkbox" /> Partida comentada
      </label>
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Adicionar partida"}
      </button>
      <FormError code={state.errorCode} />
    </form>
  )
}
