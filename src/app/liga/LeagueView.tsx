"use client"

import Link from "next/link"
import { useRef, useState } from "react"

import { get_games_between } from "@actions/games/get_games_between"
import { remove_league_user } from "@actions/leagues/remove_league_user"
import { secondaryButtonClasses } from "@styles"
import type { LeagueGame } from "@utils"

import { Collapsible } from "@components/Collapsible"
import { Skeleton } from "@components/Skeleton"
import { LeagueHeader } from "./LeagueHeader"
import { AddGameForm, AddUserForm, CreateDivisionForm, CreateLeagueForm } from "./forms"
import { LeagueTable, type RosterUser } from "./LeagueTable"

type League = { id: number; title: string; description: string | null; startDate: string | null }
type Division = { id: number; leagueId: number; title: string }
type DivisionData = { division: Division; roster: RosterUser[]; games: LeagueGame[] }
type UserOption = { id: string; name: string; nick: string }

type Picker = {
  divisionId: number
  userAId: string
  userBId: string
  games: Awaited<ReturnType<typeof get_games_between>>
  loading: boolean
}

type Props = {
  isModerator: boolean
  league: League | null
  divisions: DivisionData[]
  allUsers: UserOption[]
}

export function LeagueView({ isModerator, league, divisions, allUsers }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [picker, setPicker] = useState<Picker | null>(null)
  const [prefill, setPrefill] = useState<{ black: string; white: string } | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const visible = divisions.find((entry) => entry.division.id === selectedId) ?? divisions[0]

  async function handleCellClick(blackId: string, whiteId: string) {
    if (!visible) return
    const base = { divisionId: visible.division.id, userAId: blackId, userBId: whiteId }
    setPicker({ ...base, games: [], loading: true })
    setPrefill({ black: blackId, white: whiteId })
    const games = await get_games_between(base.divisionId, blackId, whiteId)
    setPicker({ ...base, games, loading: false })
  }

  async function handleRemoveUser(userId: string) {
    if (!visible || !window.confirm("Remover este usuário da divisão?")) return
    await remove_league_user(visible.division.id, userId)
  }

  const nameOf = (id: string) => visible?.roster.find((user) => user.id === id)?.name ?? "?"

  return (
    <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-8">
      <LeagueHeader league={league} canEdit={isModerator} />

      {!league && (
        <>
          <p className="text-center text-black/55">Ainda não há uma liga criada.</p>
          {isModerator && (
            <Collapsible title="Criar liga" defaultOpen>
              <CreateLeagueForm />
            </Collapsible>
          )}
        </>
      )}

      {league && divisions.length === 0 && (
        <p className="text-center text-black/55">Ainda não há divisões nesta liga.</p>
      )}

      {visible && (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex gap-6 overflow-x-auto border-b border-black/10">
            {divisions.map(({ division }) => (
              <button
                key={division.id}
                type="button"
                onClick={() => setSelectedId(division.id)}
                className={`cursor-pointer border-b-2 px-1 pb-2 text-sm font-semibold whitespace-nowrap transition ${
                  division.id === visible.division.id
                    ? "border-black text-black"
                    : "border-transparent text-black/50 hover:text-black/80"
                }`}
              >
                {division.title}
              </button>
            ))}
          </div>
          <LeagueTable
            roster={visible.roster}
            games={visible.games}
            isModerator={isModerator}
            onCellClick={handleCellClick}
            onRemoveUser={handleRemoveUser}
          />
        </div>
      )}

      {isModerator && league && (
        <div className="flex flex-col gap-6">
          <hr className="border-black/10" />
          {picker && (
            <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">
                {nameOf(picker.userAId)} × {nameOf(picker.userBId)}
              </h2>
              {picker.loading ? (
                <Skeleton className="mt-2 h-10 w-full" />
              ) : picker.games.length === 0 ? (
                <p className="text-sm text-black/55">Nenhuma partida ainda.</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-1 text-sm">
                  {picker.games.map((game) => (
                    <li key={game.id}>
                      <Link href={`/partida/${game.id}`} className="underline">
                        {game.date}: {game.result}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className={`mt-3 ${secondaryButtonClasses}`}
              >
                Adicionar nova partida
              </button>
            </div>
          )}

          {visible && (
            <div ref={formRef}>
              <Collapsible title="Adicionar partida" key={prefill ? `${prefill.black}-${prefill.white}` : "none"} defaultOpen={Boolean(prefill)}>
                <AddGameForm
                  divisionId={visible.division.id}
                  roster={visible.roster}
                  prefillBlackId={prefill?.black}
                  prefillWhiteId={prefill?.white}
                />
              </Collapsible>
            </div>
          )}

          <div className="grid items-start gap-6 md:grid-cols-2">
            <Collapsible title="Adicionar usuário à divisão">
              <AddUserForm divisions={divisions.map((entry) => entry.division)} allUsers={allUsers} />
            </Collapsible>
            <Collapsible title="Criar divisão">
              <CreateDivisionForm leagueId={league.id} />
            </Collapsible>
          </div>
          <Collapsible title="Criar liga">
            <CreateLeagueForm />
          </Collapsible>
        </div>
      )}
    </main>
  )
}
