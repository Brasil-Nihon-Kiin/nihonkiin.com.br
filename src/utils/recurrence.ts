export const RECURRENCES = ["none", "daily", "weekly", "biweekly", "monthly"] as const
export type Recurrence = (typeof RECURRENCES)[number]

export function isRecurrence(value: string): value is Recurrence {
  return (RECURRENCES as readonly string[]).includes(value)
}

export type RecurringEvent = {
  startsAt: Date
  endsAt: Date | null
  recurrence: Recurrence
  recurrenceUntil: Date | null
}

export type Occurrence = { start: Date; end: Date | null }

const DAY = 24 * 60 * 60 * 1000
const MAX_OCCURRENCES = 500

// Adds whole months in UTC, using the last day of the month when the day
// doesn't exist (31 Jan + 1 month = 28 Feb). São Paulo has no daylight saving,
// so a fixed offset keeps the local time of day.
function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getTime())
  target.setUTCDate(1)
  target.setUTCMonth(target.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay))
  return target
}

function nth(event: RecurringEvent, index: number): Date {
  switch (event.recurrence) {
    case "daily":
      return new Date(event.startsAt.getTime() + index * DAY)
    case "weekly":
      return new Date(event.startsAt.getTime() + index * 7 * DAY)
    case "biweekly":
      return new Date(event.startsAt.getTime() + index * 14 * DAY)
    case "monthly":
      return addMonths(event.startsAt, index)
    default:
      return event.startsAt
  }
}

// Every occurrence that starts between `from` and `to` (inclusive).
export function occurrences(event: RecurringEvent, from: Date, to: Date): Occurrence[] {
  const duration = event.endsAt ? event.endsAt.getTime() - event.startsAt.getTime() : null
  const make = (start: Date): Occurrence => ({
    start,
    end: duration === null ? null : new Date(start.getTime() + duration),
  })

  if (event.recurrence === "none") {
    return event.startsAt >= from && event.startsAt <= to ? [make(event.startsAt)] : []
  }

  const limit = event.recurrenceUntil && event.recurrenceUntil < to ? event.recurrenceUntil : to
  const result: Occurrence[] = []
  for (let index = 0, produced = 0; produced < MAX_OCCURRENCES; index++) {
    const start = nth(event, index)
    if (start > limit) break
    if (start >= from) {
      result.push(make(start))
      produced++
    }
    if (index > 100_000) break
  }
  return result
}
