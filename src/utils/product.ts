// Parsing for the admin form that creates store products.

import { slugify } from "./content"

export type ProductInput = {
  name: string
  slug: string
  description: string
  priceCents: number
  weightGrams: number
  heightCm: number
  widthCm: number
  lengthCm: number
  stockQuantity: number
  imageUrl: string | null
  active: boolean
}

export type ParsedProduct = { ok: true; value: ProductInput } | { ok: false }

// "149,90", "149.9" and "R$ 1.299,00" are all fine; the result is in cents.
export function parsePriceCents(raw: string): number | null {
  let text = raw.replace(/R\$|\s/g, "")
  if (!text) return null
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const cents = Math.round(Number(text) * 100)
  return cents > 0 ? cents : null
}

function wholeNumber(raw: string, min: number): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return value >= min && value <= 1_000_000 ? value : null
}

function isSafeImage(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true
  try {
    const { protocol } = new URL(value)
    return protocol === "http:" || protocol === "https:"
  } catch {
    return false
  }
}

export function parseProductForm(data: FormData): ParsedProduct {
  const field = (key: string) => String(data.get(key) ?? "").trim()

  const name = field("name")
  const description = field("description")
  const slug = slugify(field("slug") || name)
  const imageUrl = field("imageUrl")
  const priceCents = parsePriceCents(field("price"))
  const weightGrams = wholeNumber(field("weightGrams"), 1)
  const heightCm = wholeNumber(field("heightCm"), 1)
  const widthCm = wholeNumber(field("widthCm"), 1)
  const lengthCm = wholeNumber(field("lengthCm"), 1)
  const stockQuantity = wholeNumber(field("stockQuantity"), 0)

  // "novo" is the route of the creation form.
  if (!name || name.length > 200 || !slug || slug === "novo") return { ok: false }
  if (description.length > 5000) return { ok: false }
  if (imageUrl && !isSafeImage(imageUrl)) return { ok: false }
  if (
    priceCents === null ||
    weightGrams === null ||
    heightCm === null ||
    widthCm === null ||
    lengthCm === null ||
    stockQuantity === null
  ) {
    return { ok: false }
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      description,
      priceCents,
      weightGrams,
      heightCm,
      widthCm,
      lengthCm,
      stockQuantity,
      imageUrl: imageUrl || null,
      active: data.get("inactive") !== "on",
    },
  }
}
