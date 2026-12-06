import { createHmac, timingSafeEqual } from "node:crypto"

import { Payment } from "mercadopago"

import { mercadoPagoClient } from "./client"

export async function getPaymentDetails(paymentId: string) {
  const payment = new Payment(mercadoPagoClient)
  return payment.get({ id: paymentId })
}

// Verifies the `x-signature` header Mercado Pago sends on webhook requests,
// per https://www.mercadopago.com.br/developers/en/docs/checkout-api/webhooks#bookmark_verifying_notification_origin
// Returns true (skips verification) when no secret is configured, so local
// sandbox testing without a webhook secret keeps working.
export function isValidMercadoPagoSignature(
  dataId: string,
  signatureHeader: string | null,
  requestId: string | null,
): boolean {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET
  if (!secret) return true
  if (!signatureHeader || !requestId) return false

  const parts = Object.fromEntries(
    signatureHeader.split(",").map((part) => {
      const [key, value] = part.split("=")
      return [key?.trim(), value?.trim()]
    }),
  )
  const ts = parts.ts
  const hash = parts.v1
  if (!ts || !hash) return false

  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`
  const expected = createHmac("sha256", secret).update(manifest).digest("hex")

  const expectedBuffer = Buffer.from(expected, "hex")
  const hashBuffer = Buffer.from(hash, "hex")
  return (
    expectedBuffer.length === hashBuffer.length &&
    timingSafeEqual(expectedBuffer, hashBuffer)
  )
}

const PAYMENT_STATUS_MAP = {
  approved: "approved",
  pending: "pending",
  in_process: "pending",
  authorized: "pending",
  rejected: "rejected",
  cancelled: "cancelled",
  refunded: "refunded",
  charged_back: "refunded",
} as const

export function mapMercadoPagoStatus(
  status: string | undefined,
): "pending" | "approved" | "rejected" | "refunded" | "cancelled" {
  return PAYMENT_STATUS_MAP[status as keyof typeof PAYMENT_STATUS_MAP] ?? "pending"
}

const PAYMENT_METHOD_MAP = {
  pix: "pix",
  ticket: "boleto",
  credit_card: "credit_card",
  debit_card: "credit_card",
} as const

export function mapMercadoPagoMethod(
  paymentTypeId: string | undefined,
): "pix" | "boleto" | "credit_card" | undefined {
  return PAYMENT_METHOD_MAP[paymentTypeId as keyof typeof PAYMENT_METHOD_MAP]
}
