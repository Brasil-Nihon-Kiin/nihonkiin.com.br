import Link from "next/link"
import { notFound } from "next/navigation"

import { get_game } from "@actions"
import { getCurrentAdmin } from "@server/auth/session"
import { cardClasses } from "@styles"

type Props = { params: Promise<{ id: string }> }

function ExternalLink({ href, label }: { href: string | null; label: string }) {
  if (!href) return null
  return (
    <li>
      <a href={href} target="_blank" rel="noreferrer noopener" className="underline">
        {label}
      </a>
    </li>
  )
}

export default async function GamePage({ params }: Props) {
  if (!(await getCurrentAdmin())) notFound()

  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()

  const data = await get_game(parseInt(id, 10))
  if (!data) notFound()
  const { game, blackName, whiteName } = data

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href="/liga" className="text-sm text-black/60 hover:text-black">
        ← Liga
      </Link>
      <div className={`flex flex-col gap-4 p-6 ${cardClasses}`}>
        <h1 className="text-2xl font-bold tracking-tight">
          {blackName} <span className="text-black/40">(preto)</span> × {whiteName}{" "}
          <span className="text-black/40">(branco)</span>
        </h1>
        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-black/60">Resultado</dt>
          <dd className="font-semibold">{game.result}</dd>
          <dt className="text-black/60">Data</dt>
          <dd>{game.date}</dd>
          <dt className="text-black/60">Rating (preto)</dt>
          <dd>
            {game.ratingBlack} ({game.ratingDiffBlack >= 0 ? "+" : ""}
            {game.ratingDiffBlack})
          </dd>
          <dt className="text-black/60">Rating (branco)</dt>
          <dd>
            {game.ratingWhite} ({game.ratingDiffWhite >= 0 ? "+" : ""}
            {game.ratingDiffWhite})
          </dd>
          {game.handicapStones ? (
            <>
              <dt className="text-black/60">Handicap</dt>
              <dd>{game.handicapStones} pedras</dd>
            </>
          ) : null}
          {game.komi !== null && (
            <>
              <dt className="text-black/60">Komi</dt>
              <dd>{game.komi}</dd>
            </>
          )}
        </dl>
        <ul className="flex flex-col gap-1 text-sm">
          <ExternalLink href={game.ogsLink} label="Ver na OGS" />
          <ExternalLink href={game.aiSenseiLink} label="Ver no AI Sensei" />
          <ExternalLink href={game.youtubeLink} label="Assistir no YouTube" />
          <ExternalLink href={game.twitchLink} label="Assistir na Twitch" />
        </ul>
      </div>
    </main>
  )
}
