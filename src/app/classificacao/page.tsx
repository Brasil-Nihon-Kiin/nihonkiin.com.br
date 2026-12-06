import { desc, eq } from "drizzle-orm"
import type { Metadata } from "next"
import Link from "next/link"

import { db, usersTable } from "@db"
import { Avatar } from "@components/Avatar"
import { CountryFlag } from "@components/CountryFlag"
import { cardClasses } from "@styles"
import { avatarThumbSrc, ratingToRank, userPath } from "@utils"

export const metadata: Metadata = { title: "Classificação | Brasil Nihon Kiin" }
export const dynamic = "force-dynamic"

// Players ranked by rating.
export default async function StandingsPage() {
  const users = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      name: usersTable.name,
      state: usersTable.state,
      city: usersTable.city,
      country: usersTable.country,
      avatarId: usersTable.avatarId,
      avatarThumbId: usersTable.avatarThumbId,
      rating: usersTable.rating,
    })
    .from(usersTable)
    .where(eq(usersTable.player, true))
    .orderBy(desc(usersTable.rating), usersTable.name)

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Classificação</h1>

      <div className={`overflow-hidden ${cardClasses}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-black/55">
              <th className="px-4 py-2 font-medium">#</th>
              <th className="px-4 py-2 font-medium">Usuário</th>
              <th className="px-4 py-2 font-medium">Estado</th>
              <th className="px-4 py-2 font-medium">Cidade</th>
              <th className="px-4 py-2 font-medium">Classificação</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.id} className="border-b border-black/5 last:border-0">
                <td className="px-4 py-2 text-black/50">{index + 1}</td>
                <td className="px-4 py-2">
                  <Link href={userPath(user)} className="inline-flex items-center gap-2 font-medium text-black hover:underline">
                    <Avatar name={user.name} src={avatarThumbSrc(user)} className="h-6 w-6 text-xs" />
                    {user.name}
                    <CountryFlag countryCode={user.country} className="h-3 w-4.5 rounded-xs" />
                  </Link>
                </td>
                <td className="px-4 py-2 text-black/70">{user.state}</td>
                <td className="px-4 py-2 text-black/70">{user.city}</td>
                <td className="px-4 py-2 text-black/60">
                  <span className="flex items-baseline gap-2 tabular-nums">
                    <span className="min-w-[3ch] text-right font-semibold text-black">
                      {ratingToRank(user.rating)}
                    </span>
                    <span className="min-w-[4ch] text-left text-black/50">{user.rating}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
