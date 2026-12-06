import { and, asc, eq } from "drizzle-orm"
import Link from "next/link"

import { articlesTable, db, eventsTable } from "@db"

import type { Metadata } from "next"

import type { MessageKey } from "@i18n/messages"
import { getT } from "@i18n/server"
import { pageMetadata } from "@server/metadata"
import { loadCalendarOccurrences } from "@server/calendar"
import { getContentEditor } from "@actions/content/auth"
import { AddButton, EventCalendar } from "@components"
import { cardClasses } from "@styles"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT()
  return pageMetadata(t("calendar.title"), t("meta.calendar"))
}

export default async function CalendarPage() {
  const editor = await getContentEditor()
  const { t, intlLocale, locale } = await getT()
  const eventDateFormatter = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "long",
    timeStyle: "short",
  })
  const rows = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      location: eventsTable.location,
      startsAt: eventsTable.startsAt,
      endsAt: eventsTable.endsAt,
      recurrence: eventsTable.recurrence,
      articleSlug: articlesTable.slug,
    })
    .from(eventsTable)
    .leftJoin(
      articlesTable,
      and(eq(eventsTable.articleId, articlesTable.id), eq(articlesTable.draft, false)),
    )
    .orderBy(asc(eventsTable.startsAt))

  const { calendarEvents: events } = await loadCalendarOccurrences()

  const eventsDescending = [...rows].sort(
    (a, b) => b.startsAt.getTime() - a.startsAt.getTime(),
  )

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">
            {t("calendar.title")}
          </h1>
          <p className="text-sm text-black/55">
            {t("calendar.subtitle")}
          </p>
        </div>
        {editor && <AddButton href="/calendario/novo" label="Novo evento" />}
      </div>

      <div className={`p-4 ${cardClasses}`}>
        <EventCalendar events={events} locale={locale} />
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold tracking-tight text-black">
          {t("calendar.all")}
        </h2>
        <ul className="flex flex-col gap-3">
          {eventsDescending.map((event) => {
            const content = (
              <>
                <p className="text-xs text-black/50">
                  {eventDateFormatter.format(event.startsAt)}
                </p>
                <p className="font-medium text-black">{event.title}</p>
                {event.location && (
                  <p className="text-sm text-black/60">{event.location}</p>
                )}
                {event.recurrence !== "none" && (
                  <p className="text-xs text-black/50">
                    {t(`calendar.repeats.${event.recurrence}` as MessageKey)}
                  </p>
                )}
              </>
            )
            const cardClassName = `flex flex-col gap-1 p-4 ${cardClasses}`
            return (
              <li key={event.id} className="flex flex-col gap-1">
                {event.articleSlug ? (
                  <Link
                    href={`/artigos/${event.articleSlug}`}
                    className={`${cardClassName} transition-colors hover:bg-black/5`}
                  >
                    {content}
                  </Link>
                ) : (
                  <div className={cardClassName}>{content}</div>
                )}
                {editor && (
                  <Link
                    href={`/calendario/${event.id}/editar`}
                    className="self-end text-sm text-black/60 underline hover:text-black"
                  >
                    Editar evento
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
