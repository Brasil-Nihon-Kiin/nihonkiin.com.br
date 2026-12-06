import { notFound } from "next/navigation"

import { get_public_user } from "@actions"
import { CountryFlag } from "@components/CountryFlag"
import { cardClasses } from "@styles"
import { countryName, ratingToRank } from "@utils"

type Props = { params: Promise<{ id: string }> }

export default async function UserPage({ params }: Props) {
  const { id } = await params
  const user = await get_public_user(id)
  if (!user) notFound()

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
        <p className="text-black/70">
          <span className="font-semibold text-black">{ratingToRank(user.rating)}</span>{" "}
          <span className="tabular-nums">({user.rating})</span>
        </p>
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
        {user.description && <p className="whitespace-pre-line">{user.description}</p>}
      </div>
    </main>
  )
}
