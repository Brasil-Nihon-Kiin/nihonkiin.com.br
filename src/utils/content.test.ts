import { describe, expect, it } from "vitest"

import { parseArticleForm, parseEventForm, slugify, toSaoPauloInput } from "./content"

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

describe("slugify", () => {
  it("lowercases, strips accents and joins words with hyphens", () => {
    expect(slugify("  Torneio de Inverno — São Paulo! ")).toBe("torneio-de-inverno-sao-paulo")
  })

  it("is empty when nothing usable is left", () => {
    expect(slugify("!!!")).toBe("")
  })
})

describe("parseArticleForm", () => {
  const base = { title: "Novo torneio", content: "Primeiro.\n\nSegundo." }

  it("derives the slug from the title and fills defaults", () => {
    expect(parseArticleForm(form(base))).toEqual({
      ok: true,
      value: {
        title: "Novo torneio",
        slug: "novo-torneio",
        excerpt: "",
        content: "Primeiro.\n\nSegundo.",
        author: "Brasil Nihon Kiin",
        coverImageUrl: null,
        draft: false,
      },
    })
  })

  it("reads the draft checkbox", () => {
    const draft = parseArticleForm(form({ ...base, draft: "on" }))
    expect(draft.ok && draft.value.draft).toBe(true)
  })

  it("keeps an explicit slug, normalised", () => {
    const parsed = parseArticleForm(form({ ...base, slug: "Meu Slug" }))
    expect(parsed).toMatchObject({ ok: true, value: { slug: "meu-slug" } })
  })

  it("requires a title and content", () => {
    expect(parseArticleForm(form({ ...base, title: " " })).ok).toBe(false)
    expect(parseArticleForm(form({ ...base, content: "" })).ok).toBe(false)
  })

  it("rejects the reserved slug that would shadow the editor route", () => {
    expect(parseArticleForm(form({ ...base, slug: "novo" })).ok).toBe(false)
  })

  it("accepts a cover uploaded to this site, but no other relative path", () => {
    expect(
      parseArticleForm(form({ ...base, coverImageUrl: "/api/images/3f2a-9b" })),
    ).toMatchObject({ ok: true, value: { coverImageUrl: "/api/images/3f2a-9b" } })
    expect(parseArticleForm(form({ ...base, coverImageUrl: "/etc/passwd" })).ok).toBe(false)
    expect(parseArticleForm(form({ ...base, coverImageUrl: "//evil.com/x.png" })).ok).toBe(false)
  })

  it("only accepts http(s) cover images", () => {
    expect(parseArticleForm(form({ ...base, coverImageUrl: "javascript:alert(1)" })).ok).toBe(false)
    expect(
      parseArticleForm(form({ ...base, coverImageUrl: "https://x.com/a.png" })),
    ).toMatchObject({ ok: true, value: { coverImageUrl: "https://x.com/a.png" } })
  })
})

describe("parseEventForm", () => {
  const base = { title: "Encontro mensal", startsAt: "2026-12-20T14:00" }

  it("reads times as São Paulo time (UTC-3)", () => {
    const parsed = parseEventForm(form({ ...base, endsAt: "2026-12-20T18:00", articleId: "7" }))
    expect(parsed).toMatchObject({ ok: true })
    if (!parsed.ok) return
    expect(parsed.value.startsAt.toISOString()).toBe("2026-12-20T17:00:00.000Z")
    expect(parsed.value.endsAt?.toISOString()).toBe("2026-12-20T21:00:00.000Z")
    expect(parsed.value.articleId).toBe(7)
    expect(parsed.value.slug).toBe("encontro-mensal-2026-12-20")
  })

  it("doesn't repeat by default", () => {
    expect(parseEventForm(form(base))).toMatchObject({
      ok: true,
      value: { recurrence: "none", recurrenceUntil: null },
    })
  })

  it("reads the repetition and its last day (end of that day, São Paulo time)", () => {
    const parsed = parseEventForm(form({ ...base, recurrence: "weekly", recurrenceUntil: "2027-03-01" }))
    expect(parsed).toMatchObject({ ok: true, value: { recurrence: "weekly" } })
    if (!parsed.ok) return
    expect(parsed.value.recurrenceUntil?.toISOString()).toBe("2027-03-02T02:59:00.000Z")
  })

  it("ignores the end date when the event doesn't repeat", () => {
    expect(parseEventForm(form({ ...base, recurrenceUntil: "2027-03-01" }))).toMatchObject({
      ok: true,
      value: { recurrence: "none", recurrenceUntil: null },
    })
  })

  it("rejects an unknown repetition or a last day before the start", () => {
    expect(parseEventForm(form({ ...base, recurrence: "hourly" })).ok).toBe(false)
    expect(parseEventForm(form({ ...base, recurrence: "weekly", recurrenceUntil: "2026-12-01" })).ok).toBe(false)
    expect(parseEventForm(form({ ...base, recurrence: "weekly", recurrenceUntil: "amanhã" })).ok).toBe(false)
  })

  it("makes end and article optional", () => {
    expect(parseEventForm(form(base))).toMatchObject({
      ok: true,
      value: { endsAt: null, articleId: null, location: null, description: "" },
    })
  })

  it("rejects a missing title, a bad date, or an end before the start", () => {
    expect(parseEventForm(form({ ...base, title: "" })).ok).toBe(false)
    expect(parseEventForm(form({ ...base, startsAt: "ontem" })).ok).toBe(false)
    expect(parseEventForm(form({ ...base, endsAt: "2026-12-20T13:00" })).ok).toBe(false)
  })

  it("rejects a non-numeric article id", () => {
    expect(parseEventForm(form({ ...base, articleId: "abc" })).ok).toBe(false)
  })
})

describe("toSaoPauloInput", () => {
  it("formats an instant for a datetime-local input, in São Paulo time", () => {
    expect(toSaoPauloInput(new Date("2026-12-20T17:00:00.000Z"))).toBe("2026-12-20T14:00")
  })

  it("is empty for a missing date", () => {
    expect(toSaoPauloInput(null)).toBe("")
  })
})
