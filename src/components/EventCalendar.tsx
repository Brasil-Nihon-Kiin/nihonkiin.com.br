"use client"

import enLocale from "@fullcalendar/core/locales/en-gb"
import esLocale from "@fullcalendar/core/locales/es"
import ptBrLocale from "@fullcalendar/core/locales/pt-br"
import dayGridPlugin from "@fullcalendar/daygrid"
import interactionPlugin from "@fullcalendar/interaction"
import listPlugin from "@fullcalendar/list"
import FullCalendar from "@fullcalendar/react"
import { useRouter } from "next/navigation"

import type { Locale } from "@utils"
import { useEffect, useRef } from "react"

export type CalendarEvent = {
  id: string
  title: string
  start: string
  end?: string
  location?: string | null
  articleSlug?: string | null
}

export type EventCalendarProps = {
  events: CalendarEvent[]
  locale?: Locale
}

const CALENDAR_LOCALES = { pt: ptBrLocale, es: esLocale, en: enLocale }

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
})

const MOBILE_MEDIA_QUERY = "(max-width: 639px)"

// FullCalendar writes month names in lowercase; capitalize the first letter.
function titleFor(
  arg: { date: { marker: Date }; start: { marker: Date }; end?: { marker: Date } },
  code: string,
) {
  const spanDays = arg.end ? (arg.end.marker.getTime() - arg.start.marker.getTime()) / 86_400_000 : 0
  const text =
    spanDays > 10 || !arg.end
      ? new Intl.DateTimeFormat(code, { month: "long", year: "numeric", timeZone: "UTC" }).format(arg.date.marker)
      : new Intl.DateTimeFormat(code, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).formatRange(
          arg.start.marker,
          new Date(arg.end.marker.getTime() - 1),
        )
  return text.charAt(0).toLocaleUpperCase(code) + text.slice(1)
}

export function EventCalendar({ events, locale = "pt" }: EventCalendarProps) {
  const router = useRouter()
  const calendarRef = useRef<FullCalendar>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY)

    function applyView(isMobile: boolean) {
      calendarRef.current
        ?.getApi()
        .changeView(isMobile ? "dayGridWeek" : "dayGridMonth")
    }

    applyView(mediaQuery.matches)

    function handleChange(event: MediaQueryListEvent) {
      applyView(event.matches)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  return (
    <FullCalendar
      ref={calendarRef}
      plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
      headerToolbar={{
        left: "title",
        right: "dayGridMonth,dayGridWeek,listMonth today prev,next",
      }}
      initialView="dayGridMonth"
      titleFormat={(arg) => titleFor(arg, CALENDAR_LOCALES[locale].code)}
      locale={CALENDAR_LOCALES[locale]}
      height="auto"
      events={events}
      eventContent={(arg) => {
        const location = arg.event.extendedProps.location as
          | string
          | null
          | undefined
        return (
          <div className="flex flex-col gap-0.5 overflow-hidden px-1 py-0.5 leading-tight">
            <span className="truncate text-[11px] font-semibold">
              {arg.event.start ? timeFormatter.format(arg.event.start) : ""}{" "}
              {arg.event.title}
            </span>
            {location && (
              <span className="truncate text-[10px] opacity-80">
                {location}
              </span>
            )}
          </div>
        )
      }}
      eventClick={(info) => {
        info.jsEvent.preventDefault()
        const articleSlug = info.event.extendedProps.articleSlug as
          | string
          | null
          | undefined
        if (articleSlug) router.push(`/artigos/${articleSlug}`)
      }}
    />
  )
}
