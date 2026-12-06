import { inArray } from "drizzle-orm"
import Link from "next/link"

import { db, usersTable } from "@db"
import { getT } from "@i18n/server"
import { cardClasses } from "@styles"
import { userPath } from "@utils"
import { Avatar } from "./Avatar"

import type { MessageKey } from "@i18n/messages"

// `username` links the person to their profile (and shows their picture).
const TEAM: { name: string; role: MessageKey; username?: string }[] = [
  { name: "Felipe Herman van Riemsdijk", role: "team.president" },
  { name: "Philippe Fanaro", role: "team.developer", username: "philippe.fanaro" },
  { name: "Helcio Pacheco", role: "team.developer" },
]

// The people behind the Brasil Nihon Kiin and this site, on the About page.
export async function TeamSection() {
  const { t } = await getT()

  const usernames = TEAM.flatMap((person) => (person.username ? [person.username] : []))
  const profiles = await db
    .select({ id: usersTable.id, username: usersTable.username, avatarId: usersTable.avatarId })
    .from(usersTable)
    .where(inArray(usersTable.username, usernames))

  return (
    <section className={`@container ${cardClasses}`}>
      <h2 className="p-5 pb-3 text-xl font-bold tracking-tight text-black">{t("team.title")}</h2>
      {/* A column on narrow cards, a row of centered people on wide ones. */}
      <ul className="flex flex-col divide-y divide-black/10 border-t border-black/10 @xl:flex-row @xl:divide-x @xl:divide-y-0">
        {TEAM.map((person) => {
          const profile = profiles.find((entry) => entry.username === person.username)
          const content = (
            <>
              <Avatar
                name={person.name}
                src={profile?.avatarId ? `/api/images/${profile.avatarId}` : null}
                className="h-12 w-12 text-lg @xl:h-16 @xl:w-16 @xl:text-2xl"
              />
              <span className="flex flex-col @xl:items-center">
                <span className="font-semibold text-black group-hover:underline">{person.name}</span>
                <span className="text-sm text-black/60">{t(person.role)}</span>
              </span>
            </>
          )
          const classes = "group flex items-center gap-3 px-5 py-3 @xl:flex-1 @xl:flex-col @xl:px-4 @xl:py-5 @xl:text-center"
          return (
            <li key={person.name} className="flex @xl:flex-1">
              {profile ? (
                <Link href={userPath(profile)} className={`${classes} w-full`}>
                  {content}
                </Link>
              ) : (
                <div className={`${classes} w-full`}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
