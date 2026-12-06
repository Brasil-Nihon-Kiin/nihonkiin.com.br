import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db, ordersTable, paymentsTable } from "@db"
import {
  getPaymentDetails,
  isValidMercadoPagoSignature,
  mapMercadoPagoMethod,
  mapMercadoPagoStatus,
} from "@payments"

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const paymentId: string | null =
    body?.data?.id ?? request.nextUrl.searchParams.get("data.id")

  if (!paymentId) {
    return NextResponse.json({ ok: true })
  }

  const isValid = isValidMercadoPagoSignature(
    paymentId,
    request.headers.get("x-signature"),
    request.headers.get("x-request-id"),
  )
  if (!isValid) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 })
  }

  const payment = await getPaymentDetails(paymentId)
  const orderId = Number(payment.external_reference)

  if (!orderId) {
    return NextResponse.json({ ok: true })
  }

  const status = mapMercadoPagoStatus(payment.status)

  await db
    .update(paymentsTable)
    .set({
      status,
      externalId: String(payment.id),
      method: mapMercadoPagoMethod(payment.payment_type_id),
      rawPayload: payment,
      updatedAt: new Date(),
    })
    .where(eq(paymentsTable.orderId, orderId))

  if (status === "approved") {
    await db
      .update(ordersTable)
      .set({ status: "paid", updatedAt: new Date() })
      .where(eq(ordersTable.id, orderId))
  }

  return NextResponse.json({ ok: true })
}
