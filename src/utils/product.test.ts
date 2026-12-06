import { describe, expect, it } from "vitest"

import { parsePriceCents, parseProductForm } from "./product"

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

const valid = {
  name: "Tabuleiro de Go",
  price: "149,90",
  weightGrams: "1200",
  heightCm: "5",
  widthCm: "45",
  lengthCm: "42",
  stockQuantity: "10",
}

describe("parsePriceCents", () => {
  it("reads reais with a comma or a dot", () => {
    expect(parsePriceCents("149,90")).toBe(14990)
    expect(parsePriceCents("149.9")).toBe(14990)
    expect(parsePriceCents("R$ 1.299,00")).toBe(129900)
    expect(parsePriceCents("20")).toBe(2000)
  })

  it("rejects zero, negatives and text", () => {
    expect(parsePriceCents("0")).toBeNull()
    expect(parsePriceCents("-5")).toBeNull()
    expect(parsePriceCents("abc")).toBeNull()
    expect(parsePriceCents("")).toBeNull()
  })
})

describe("parseProductForm", () => {
  it("accepts a complete product and makes the slug from the name", () => {
    const parsed = parseProductForm(form(valid))
    expect(parsed).toEqual({
      ok: true,
      value: {
        name: "Tabuleiro de Go",
        slug: "tabuleiro-de-go",
        description: "",
        priceCents: 14990,
        weightGrams: 1200,
        heightCm: 5,
        widthCm: 45,
        lengthCm: 42,
        stockQuantity: 10,
        imageUrl: null,
        active: true,
      },
    })
  })

  it("requires a name and a price", () => {
    expect(parseProductForm(form({ ...valid, name: " " })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, price: "" })).ok).toBe(false)
  })

  it("requires positive whole shipping measures and a non-negative stock", () => {
    expect(parseProductForm(form({ ...valid, weightGrams: "0" })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, heightCm: "1.5" })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, stockQuantity: "-1" })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, stockQuantity: "0" })).ok).toBe(true)
  })

  it("only takes site-relative image links (the store can't render other hosts)", () => {
    expect(parseProductForm(form({ ...valid, imageUrl: "javascript:alert(1)" })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, imageUrl: "https://example.com/a.png" })).ok).toBe(false)
    expect(parseProductForm(form({ ...valid, imageUrl: "//example.com/a.png" })).ok).toBe(false)
    const local = parseProductForm(form({ ...valid, imageUrl: "/api/images/abc" }))
    expect(local.ok && local.value.imageUrl).toBe("/api/images/abc")
  })

  it("keeps the creation route free", () => {
    expect(parseProductForm(form({ ...valid, name: "Novo" })).ok).toBe(false)
  })

  it("lets the admin hide the product", () => {
    const parsed = parseProductForm(form({ ...valid, inactive: "on" }))
    expect(parsed.ok && parsed.value.active).toBe(false)
  })
})
