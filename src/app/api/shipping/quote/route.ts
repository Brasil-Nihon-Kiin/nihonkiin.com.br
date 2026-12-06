import { inArray } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db, productsTable } from "@db"
import { getShippingQuote } from "@shipping"

type QuoteRequestBody = {
  destinationCep: string
  items: { productId: number; quantity: number }[]
}

export async function POST(request: NextRequest) {
  const { destinationCep, items }: QuoteRequestBody = await request.json()

  if (!destinationCep || !items?.length) {
    return NextResponse.json(
      { error: "destinationCep and items are required" },
      { status: 400 },
    )
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(
      inArray(
        productsTable.id,
        items.map((item) => item.productId),
      ),
    )

  const quotes = await getShippingQuote(
    destinationCep,
    items.map((item) => {
      const product = products.find((p) => p.id === item.productId)

      if (!product) {
        throw new Error(`Product ${item.productId} not found`)
      }

      return {
        id: String(product.id),
        widthCm: product.widthCm,
        heightCm: product.heightCm,
        lengthCm: product.lengthCm,
        weightGrams: product.weightGrams,
        quantity: item.quantity,
        insuranceValueCents: product.priceCents * item.quantity,
      }
    }),
  )

  return NextResponse.json({ quotes })
}
