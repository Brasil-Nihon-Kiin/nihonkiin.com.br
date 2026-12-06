import "server-only"

import { and, asc, eq } from "drizzle-orm"

import { articlesTable, db, eventsTable } from "@db"
import { isRecurrence, occurrences } from "@utils"
import type { CalendarEvent } from "@components/EventCalendar"

const MONTH = 30 * 24 * 60 * 60 * 1000

// Every occurrence (recurring events expanded) from half a year ago to a year
// and a half ahead, ordered by start. Drafts' articles aren't linked.
export async function loadCalendarOccurrences() {
  const rows = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      location: eventsTable.location,
      startsAt: eventsTable.startsAt,
      endsAt: eventsTable.endsAt,
      recurrence: eventsTable.recurrence,
      recurrenceUntil: eventsTable.recurrenceUntil,
      articleSlug: articlesTable.slug,
    })
    .from(eventsTable)
    .leftJoin(
      articlesTable,
      and(eq(eventsTable.articleId, articlesTable.id), eq(articlesTable.draft, false)),
    )
    .orderBy(asc(eventsTable.startsAt))

  const now = Date.now()
  const from = new Date(now - 6 * MONTH)
  const to = new Date(now + 18 * MONTH)

  const list = rows.flatMap((row) =>
    occurrences(
      {
        startsAt: row.startsAt,
        endsAt: row.endsAt,
        recurrence: isRecurrence(row.recurrence) ? row.recurrence : "none",
        recurrenceUntil: row.recurrenceUntil,
      },
      from,
      to,
    ).map((occurrence) => ({
      id: row.id,
      title: row.title,
      location: row.location,
      articleSlug: row.articleSlug,
      start: occurrence.start,
      end: occurrence.end,
    })),
  )
  list.sort((a, b) => a.start.getTime() - b.start.getTime())

  const calendarEvents: CalendarEvent[] = list.map((item) => ({
    id: `${item.id}-${item.start.getTime()}`,
    title: item.title,
    location: item.location,
    start: item.start.toISOString(),
    end: item.end ? item.end.toISOString() : undefined,
    articleSlug: item.articleSlug,
  }))

  const upcoming = list.filter((item) => item.start.getTime() >= now)

  return { occurrences: list, upcoming, calendarEvents }
}
