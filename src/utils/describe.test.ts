import { describe, expect, it } from "vitest"

import { describeArticle } from "./describe"

describe("describeArticle", () => {
  it("prefers the excerpt", () => {
    expect(describeArticle("Resumo curto.", "Texto longo do artigo.")).toBe("Resumo curto.")
  })

  it("falls back to the start of the body, without Markdown syntax", () => {
    const body = "## Título\n\nUm **torneio** com [inscrições](https://x.com) abertas.\n\n![foto](/api/images/1)\n\nMais texto."
    expect(describeArticle("", body)).toBe("Título Um torneio com inscrições abertas. Mais texto.")
  })

  it("cuts long text at a word boundary with an ellipsis", () => {
    const text = "palavra ".repeat(60)
    const result = describeArticle("", text)
    expect(result.length).toBeLessThanOrEqual(160)
    expect(result.endsWith("…")).toBe(true)
    expect(result.endsWith(" …")).toBe(false)
  })

  it("is empty when there is nothing to say", () => {
    expect(describeArticle("  ", "![](/api/images/1)")).toBe("")
  })
})
