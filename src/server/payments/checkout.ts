import { Preference } from "mercadopago"

import { mercadoPagoClient } from "./client"

export type CheckoutItem = {
  id: string
  title: string
  quantity: number
  unitPriceCents: number
}

export type CreateCheckoutPreferenceInput = {
  orderId: number
  items: CheckoutItem[]
  shippingCents: number
  payerEmail: string
}

// Checkout Pro: Mercado Pago hosts the payment form (Pix, boleto, card),
// we just redirect the buyer to the returned `init_point`.
export async function createCheckoutPreference({
  orderId,
  items,
  shippingCents,
  payerEmail,
}: CreateCheckoutPreferenceInput) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL!
  // auto_return requires a publicly reachable https back_url; Mercado Pago
  // rejects it against localhost, so only send it once we're not on localhost.
  const isPubliclyReachable = !baseUrl.includes("localhost")
  const preference = new Preference(mercadoPagoClient)

  return preference.create({
    body: {
      items: [
        ...items.map((item) => ({
          id: item.id,
          title: item.title,
          quantity: item.quantity,
          unit_price: item.unitPriceCents / 100,
          currency_id: "BRL",
        })),
        ...(shippingCents > 0
          ? [
              {
                id: "shipping",
                title: "Frete",
                quantity: 1,
                unit_price: shippingCents / 100,
                currency_id: "BRL",
              },
            ]
          : []),
      ],
      payer: { email: payerEmail },
      external_reference: String(orderId),
      notification_url: `${baseUrl}/api/payments/mercado-pago/webhook`,
      back_urls: {
        success: `${baseUrl}/checkout/success`,
        pending: `${baseUrl}/checkout/pending`,
        failure: `${baseUrl}/checkout/failure`,
      },
      ...(isPubliclyReachable ? { auto_return: "approved" as const } : {}),
    },
  })
}
