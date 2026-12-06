import { eq, inArray } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import {
  addressesTable,
  customersTable,
  db,
  orderItemsTable,
  ordersTable,
  paymentsTable,
  productsTable,
} from "@db"
import { createCheckoutPreference } from "@payments"
import { auth } from "@server/auth/config"

type CheckoutRequestBody = {
  customer: { name: string; email: string; phone?: string; cpf?: string }
  address: {
    cep: string
    street: string
    number: string
    complement?: string
    district: string
    city: string
    state: string
  }
  items: { productId: number; quantity: number }[]
  shipping: { serviceName: string; priceCents: number }
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Você precisa entrar para finalizar a compra." },
      { status: 401 },
    )
  }

  const body: CheckoutRequestBody = await request.json()

  if (!body.items?.length) {
    return NextResponse.json({ error: "items are required" }, { status: 400 })
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(
      inArray(
        productsTable.id,
        body.items.map((item) => item.productId),
      ),
    )

  const subtotalCents = body.items.reduce((total, item) => {
    const product = products.find((p) => p.id === item.productId)

    if (!product) {
      throw new Error(`Product ${item.productId} not found`)
    }

    return total + product.priceCents * item.quantity
  }, 0)

  const shippingCents = body.shipping.priceCents

  const [customer] = await db
    .insert(customersTable)
    .values(body.customer)
    .onConflictDoUpdate({
      target: customersTable.email,
      set: { name: body.customer.name, phone: body.customer.phone, cpf: body.customer.cpf },
    })
    .returning()

  const [address] = await db
    .insert(addressesTable)
    .values({ ...body.address, customerId: customer.id })
    .returning()

  const [order] = await db
    .insert(ordersTable)
    .values({
      userId: session?.user?.id,
      customerId: customer.id,
      addressId: address.id,
      subtotalCents,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
    })
    .returning()

  await db.insert(orderItemsTable).values(
    body.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!

      return {
        orderId: order.id,
        productId: product.id,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
      }
    }),
  )

  const preference = await createCheckoutPreference({
    orderId: order.id,
    payerEmail: customer.email,
    shippingCents,
    items: body.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!

      return {
        id: String(product.id),
        title: product.name,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
      }
    }),
  })

  await db
    .insert(paymentsTable)
    .values({ orderId: order.id, externalId: preference.id })

  await db
    .update(ordersTable)
    .set({ status: "awaiting_payment", updatedAt: new Date() })
    .where(eq(ordersTable.id, order.id))

  return NextResponse.json({
    orderId: order.id,
    checkoutUrl: preference.init_point,
  })
}
