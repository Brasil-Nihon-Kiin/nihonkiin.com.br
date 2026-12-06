"use client"

import { useState } from "react"

import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  secondaryButtonClasses,
} from "@styles"

type ShippingQuote = {
  serviceId: string
  serviceName: string
  companyName: string
  priceCents: number
  deliveryDays: number | null
}

export type ShippingEstimateProps = {
  productId: number
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

// Informational only: quotes shipping for a single unit of this product.
// The actual checkout combines all cart items on the Cart page.
export function ShippingEstimate({ productId }: ShippingEstimateProps) {
  const [cep, setCep] = useState("")
  const [quotes, setQuotes] = useState<ShippingQuote[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleQuote() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationCep: cep,
          items: [{ productId, quantity: 1 }],
        }),
      })

      if (!response.ok) throw new Error("Não foi possível calcular o frete.")

      const data = await response.json()
      setQuotes(data.quotes)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao calcular frete.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`flex w-full flex-col gap-3 p-4 ${cardClasses}`}>
      <p className="text-sm font-semibold text-black">Calcular frete</p>
      <div className="flex items-end gap-2">
        <label className="flex w-32 flex-col gap-1.5">
          <span className={labelClasses}>CEP</span>
          <input
            value={cep}
            onChange={(e) => setCep(e.target.value)}
            className={inputClasses}
          />
        </label>
        <button
          onClick={handleQuote}
          disabled={loading || cep.length < 8}
          className={secondaryButtonClasses}
        >
          {loading ? "Calculando..." : "Calcular"}
        </button>
      </div>
      {quotes.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-sm">
          {quotes.map((quote) => (
            <li
              key={quote.serviceId}
              className="flex items-center justify-between gap-2 border-t border-black/10 pt-1.5 first:border-t-0 first:pt-0"
            >
              <span className="text-black/70">
                {quote.companyName} {quote.serviceName}
                {quote.deliveryDays ? ` · ${quote.deliveryDays} dias` : ""}
              </span>
              <span className="font-medium text-black">
                {priceFormatter.format(quote.priceCents / 100)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && <p className={errorTextClasses}>{error}</p>}
    </div>
  )
}
