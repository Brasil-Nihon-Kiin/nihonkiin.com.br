"use client"

import Link from "next/link"

import { CountryFlag } from "@components/CountryFlag"
import {
  cellResult,
  countryName,
  ratingToRank,
  standings,
  userPath,
  type LeagueGame,
} from "@utils"

export type RosterUser = {
  id: string
  username: string | null
  name: string
  nick: string
  rating: number
  ogsLink: string | null
  country: string | null
}

type LeagueTableProps = {
  roster: RosterUser[]
  games: LeagueGame[]
  isModerator: boolean
  onCellClick: (blackId: string, whiteId: string) => void
  onRemoveUser: (userId: string) => void
}

const headCell = "border-b border-black/10 px-3 py-2"

export function LeagueTable({
  roster,
  games,
  isModerator,
  onCellClick,
  onRemoveUser,
}: LeagueTableProps) {
  const table = standings(
    roster.map((user) => user.id),
    games,
  )

  return (
    <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white shadow-sm">
      <table className="w-full table-fixed border-collapse text-center text-sm">
        <thead>
          <tr className="divide-x divide-black/10 bg-neutral-100">
            {isModerator && <th className={`${headCell} w-10`} />}
            <th className={`${headCell} w-44 text-left`}>Nome</th>
            <th className={`${headCell} w-24`}>Rating</th>
            <th className={`${headCell} w-32 text-left`}>OGS</th>
            <th className={`${headCell} w-20`}>Pontos</th>
            {roster.map((user) => (
              <th key={user.id} title={user.name} className={`${headCell} w-12`}>
                {user.name.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {roster.map((row) => (
            <tr
              key={row.id}
              className="divide-x divide-black/10 odd:bg-white even:bg-neutral-50"
            >
              {isModerator && (
                <td className="px-2 py-2">
                  <button
                    type="button"
                    title="Remover da divisão"
                    aria-label={`Remover ${row.name} da divisão`}
                    onClick={() => onRemoveUser(row.id)}
                    className="mx-auto flex size-5 cursor-pointer items-center justify-center rounded-full border border-red-300 text-red-600 transition hover:bg-red-100"
                  >
                    −
                  </button>
                </td>
              )}
              <td className="px-3 py-2 text-left font-semibold">
                <Link
                  href={userPath(row)}
                  className="inline-flex items-center gap-1.5 text-nowrap hover:underline"
                >
                  {row.name}
                  <CountryFlag
                    countryCode={row.country}
                    title={countryName(row.country)}
                    className="h-2.75 w-5 shrink-0 rounded-xs"
                  />
                </Link>
              </td>
              <td className="px-2.5 py-2 text-black/60">
                <span className="flex items-baseline justify-center gap-2 tabular-nums">
                  <span className="min-w-[3ch] text-right font-semibold text-black">
                    {ratingToRank(row.rating)}
                  </span>
                  <span className="min-w-[4ch] text-left text-black/50">
                    {row.rating}
                  </span>
                </span>
              </td>
              <td className="px-3 py-2 text-left text-green-700">
                {row.ogsLink ? (
                  <Link href={row.ogsLink} target="_blank" rel="noreferrer noopener">
                    {row.nick}
                  </Link>
                ) : (
                  row.nick
                )}
              </td>
              <td className="px-3 py-2 font-semibold text-black tabular-nums">
                {table[row.id].wins}
                <span className="text-black/40"> : {table[row.id].losses}</span>
              </td>
              {roster.map((column) => {
                if (column.id === row.id) {
                  return (
                    <td key={column.id} className="px-3 py-2 text-black/20">
                      X
                    </td>
                  )
                }

                const cell = cellResult(games, row.id, column.id)
                const tone = cell?.outcome === "win" ? "text-green-600" : "text-red-500"
                const label = cell ? (cell.outcome === "win" ? "V" : "D") : null

                if (!isModerator) {
                  return (
                    <td key={column.id} className="p-0">
                      {cell && (
                        <Link
                          href={`/partida/${cell.gameId}`}
                          className={`flex h-full w-full items-center justify-center px-3 py-2 font-bold transition hover:bg-black/5 ${tone}`}
                        >
                          {label}
                        </Link>
                      )}
                    </td>
                  )
                }

                return (
                  <td key={column.id} className="p-0">
                    <button
                      type="button"
                      title="Ver ou adicionar partida"
                      onClick={() => onCellClick(row.id, column.id)}
                      className={`h-full w-full cursor-pointer px-3 py-2 font-bold transition hover:bg-black/5 ${
                        cell ? tone : "text-black/25 hover:text-black/60"
                      }`}
                    >
                      {label ?? "+"}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
