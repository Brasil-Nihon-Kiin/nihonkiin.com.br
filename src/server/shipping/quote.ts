import { melhorEnvioFetch } from "./client"

export type ShippingQuoteProduct = {
  id: string
  widthCm: number
  heightCm: number
  lengthCm: number
  weightGrams: number
  quantity: number
  insuranceValueCents: number
}

export type ShippingQuote = {
  serviceId: string
  serviceName: string
  companyName: string
  priceCents: number
  deliveryDays: number | null
}

type MelhorEnvioQuoteResult = {
  id: number
  name: string
  price?: string
  delivery_time?: number
  company?: { name: string }
  error?: string
}

export async function getShippingQuote(
  destinationCep: string,
  products: ShippingQuoteProduct[],
): Promise<ShippingQuote[]> {
  const results = await melhorEnvioFetch<MelhorEnvioQuoteResult[]>(
    "/api/v2/me/shipment/calculate",
    {
      method: "POST",
      body: JSON.stringify({
        from: { postal_code: process.env.STORE_ORIGIN_CEP },
        to: { postal_code: destinationCep },
        products: products.map((product) => ({
          id: product.id,
          width: product.widthCm,
          height: product.heightCm,
          length: product.lengthCm,
          weight: product.weightGrams / 1000,
          insurance_value: product.insuranceValueCents / 100,
          quantity: product.quantity,
        })),
      }),
    },
  )

  return results
    .filter((result) => !result.error && result.price)
    .map((result) => ({
      serviceId: String(result.id),
      serviceName: result.name,
      companyName: result.company?.name ?? "",
      priceCents: Math.round(Number(result.price) * 100),
      deliveryDays: result.delivery_time ?? null,
    }))
}
