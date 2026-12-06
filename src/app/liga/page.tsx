import type { Metadata } from "next"

import {
  get_division_games,
  get_division_roster,
  get_divisions,
  get_leagues,
  get_users,
} from "@actions"

import { getCurrentModerator } from "@server/auth/session"

import { LeagueView } from "./LeagueView"

export const metadata: Metadata = { title: "Liga | Brasil Nihon Kiin" }

// The league changes whenever a moderator adds a game; never serve it stale.
export const dynamic = "force-dynamic"

export default async function LeaguePage() {
  const [moderator, leagues] = await Promise.all([
    getCurrentModerator(),
    get_leagues(),
  ])
  const isModerator = Boolean(moderator)
  const league = leagues.at(-1) ?? null

  if (!league) {
    return <LeagueView isModerator={isModerator} league={null} divisions={[]} allUsers={[]} />
  }

  const [divisionRows, allUsers] = await Promise.all([
    get_divisions(league.id),
    isModerator ? get_users() : Promise.resolve([]),
  ])

  const divisions = await Promise.all(
    divisionRows.map(async (division) => {
      const [roster, games] = await Promise.all([
        get_division_roster(division.id),
        get_division_games(division.id),
      ])
      return { division, roster, games }
    }),
  )

  return (
    <LeagueView
      isModerator={isModerator}
      league={league}
      divisions={divisions}
      allUsers={allUsers}
    />
  )
}
