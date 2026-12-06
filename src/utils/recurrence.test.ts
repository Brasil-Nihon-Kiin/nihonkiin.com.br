import { describe, expect, it } from "vitest"

import { occurrences, type Recurrence } from "./recurrence"

const d = (iso: string) => new Date(iso)

function run(recurrence: Recurrence, opts: { until?: string | null; from?: string; to?: string } = {}) {
  return occurrences(
    { startsAt: d("2026-01-31T21:00:00Z"), endsAt: d("2026-01-31T23:00:00Z"), recurrence, recurrenceUntil: opts.until ? d(opts.until) : null },
    d(opts.from ?? "2026-01-01T00:00:00Z"),
    d(opts.to ?? "2026-03-31T00:00:00Z"),
  )
}

describe("occurrences", () => {
  it("returns the event itself when it doesn't repeat", () => {
    expect(run("none")).toEqual([{ start: d("2026-01-31T21:00:00Z"), end: d("2026-01-31T23:00:00Z") }])
  })

  it("leaves out a single event outside the window", () => {
    expect(run("none", { from: "2026-02-15T00:00:00Z" })).toEqual([])
  })

  it("repeats weekly, keeping the duration", () => {
    const list = run("weekly", { to: "2026-02-20T00:00:00Z" })
    expect(list.map((o) => o.start.toISOString())).toEqual([
      "2026-01-31T21:00:00.000Z",
      "2026-02-07T21:00:00.000Z",
      "2026-02-14T21:00:00.000Z",
    ])
    expect(list[1].end!.getTime() - list[1].start.getTime()).toBe(2 * 3600_000)
  })

  it("repeats every two weeks", () => {
    const list = run("biweekly", { to: "2026-03-01T00:00:00Z" })
    expect(list.map((o) => o.start.toISOString().slice(0, 10))).toEqual(["2026-01-31", "2026-02-14", "2026-02-28"])
  })

  it("repeats daily and stops at the end date", () => {
    const list = run("daily", { until: "2026-02-02T23:59:00Z", to: "2026-03-01T00:00:00Z" })
    expect(list.map((o) => o.start.toISOString().slice(0, 10))).toEqual(["2026-01-31", "2026-02-01", "2026-02-02"])
  })

  it("repeats monthly on the same day, using the last day of shorter months", () => {
    const list = run("monthly", { to: "2026-04-01T00:00:00Z" })
    expect(list.map((o) => o.start.toISOString().slice(0, 10))).toEqual(["2026-01-31", "2026-02-28", "2026-03-31"])
  })

  it("only returns occurrences inside the window", () => {
    const list = run("weekly", { from: "2026-02-10T00:00:00Z", to: "2026-02-20T00:00:00Z" })
    expect(list.map((o) => o.start.toISOString().slice(0, 10))).toEqual(["2026-02-14"])
  })

  it("caps the number of occurrences", () => {
    const list = occurrences(
      { startsAt: d("2026-01-01T12:00:00Z"), endsAt: null, recurrence: "daily", recurrenceUntil: null },
      d("2026-01-01T00:00:00Z"),
      d("2036-01-01T00:00:00Z"),
    )
    expect(list.length).toBeLessThanOrEqual(500)
  })
})
