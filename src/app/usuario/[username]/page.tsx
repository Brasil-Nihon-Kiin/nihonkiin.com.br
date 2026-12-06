import { count, gt } from "drizzle-orm"
import { notFound, redirect } from "next/navigation"

import { get_public_user } from "@actions"
import { db, usersTable } from "@db"
import { CountryFlag } from "@components/CountryFlag"
import { ArticleMarkdown } from "@components/ArticleMarkdown"
import { RatingEditor } from "@components/RatingEditor"
import { getCurrentAdmin } from "@server/auth/session"
import { cardClasses } from "@styles"
import { countryName, ratingToRank, userPath } from "@utils"

type Props = { params: Promise<{ username: string }> }

export const dynamic = "force-dynamic"

export default async function UserPage({ params }: Props) {
  const { username: key } = await params
  const user = await get_public_user(decodeURIComponent(key))
  if (!user) notFound()
  // One address per user: the username when there is one.
  if (userPath(user) !== `/usuario/${key}`) redirect(userPath(user))

  // Ratings are only shown to admins for now.
  const admin = await getCurrentAdmin()
  let position = 0
  if (admin) {
    const [{ ahead }] = await db
      .select({ ahead: count() })
      .from(usersTable)
      .where(gt(usersTable.rating, user.rating))
    position = ahead + 1
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className={`flex flex-col gap-3 p-6 ${cardClasses}`}>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          {user.name}
          <CountryFlag
            countryCode={user.country}
            title={countryName(user.country)}
            className="h-4 w-6 rounded-xs"
          />
        </h1>
        {admin && (
          <p className="text-black/70">
            <span className="font-semibold text-black">{ratingToRank(user.rating)}</span>{" "}
            <span className="tabular-nums">({user.rating})</span> · posição{" "}
            <span className="tabular-nums">#{position}</span>
          </p>
        )}
        {user.nick && (
          <p className="text-sm">
            OGS:{" "}
            {user.ogsLink ? (
              <a
                href={user.ogsLink}
                target="_blank"
                rel="noreferrer noopener"
                className="text-green-700 underline"
              >
                {user.nick}
              </a>
            ) : (
              user.nick
            )}
          </p>
        )}
        {user.description && <ArticleMarkdown content={user.description} boards={false} />}
        {admin && (
          <div className="border-t border-black/10 pt-4">
            <RatingEditor key={user.rating} userId={user.id} rating={user.rating} />
          </div>
        )}
      </div>
    </main>
  )
}
