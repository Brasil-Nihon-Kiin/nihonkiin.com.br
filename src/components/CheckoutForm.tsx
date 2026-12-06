"use client"

import { useState } from "react"

import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
  secondaryButtonClasses,
} from "@styles"

type ShippingQuote = {
  serviceId: string
  serviceName: string
  companyName: string
  priceCents: number
  deliveryDays: number | null
}

export type CheckoutFormProps = {
  items: { productId: number; quantity: number }[]
  onSuccess?: () => void
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export function CheckoutForm({ items, onSuccess }: CheckoutFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [cep, setCep] = useState("")
  const [street, setStreet] = useState("")
  const [number, setNumber] = useState("")
  const [complement, setComplement] = useState("")
  const [district, setDistrict] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [quotes, setQuotes] = useState<ShippingQuote[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null,
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleQuote() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinationCep: cep, items }),
      })

      if (!response.ok) throw new Error("Não foi possível calcular o frete.")

      const data = await response.json()
      setQuotes(data.quotes)
      setSelectedServiceId(data.quotes[0]?.serviceId ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao calcular frete.")
    } finally {
      setLoading(false)
    }
  }

  async function handleCheckout() {
    const quote = quotes.find((q) => q.serviceId === selectedServiceId)
    if (!quote) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email },
          address: { cep, street, number, complement, district, city, state },
          items,
          shipping: {
            serviceName: quote.serviceName,
            priceCents: quote.priceCents,
          },
        }),
      })

      if (!response.ok)
        throw new Error("Não foi possível iniciar o pagamento.")

      const data = await response.json()
      onSuccess?.()
      window.location.href = data.checkoutUrl
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao finalizar compra.")
      setLoading(false)
    }
  }

  return (
    <div className={`flex flex-col gap-4 p-6 ${cardClasses}`}>
      <p className="text-base font-semibold text-black">Finalizar compra</p>

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Nome</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClasses}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>E-mail</span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClasses}
          />
        </label>
        <div className="flex items-end gap-2">
          <label className="flex w-28 flex-col gap-1.5">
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
            Calcular frete
          </button>
        </div>
      </div>

      {quotes.length > 0 && (
        <>
          <div className="flex flex-col gap-3 border-t border-black/10 pt-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClasses}>Rua</span>
              <input
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className={inputClasses}
              />
            </label>
            <div className="flex gap-2">
              <label className="flex w-24 flex-col gap-1.5">
                <span className={labelClasses}>Número</span>
                <input
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className={inputClasses}
                />
              </label>
              <label className="flex flex-1 flex-col gap-1.5">
                <span className={labelClasses}>Complemento</span>
                <input
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  className={inputClasses}
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className={labelClasses}>Bairro</span>
              <input
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={inputClasses}
              />
            </label>
            <div className="flex gap-2">
              <label className="flex flex-1 flex-col gap-1.5">
                <span className={labelClasses}>Cidade</span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClasses}
                />
              </label>
              <label className="flex w-20 flex-col gap-1.5">
                <span className={labelClasses}>UF</span>
                <input
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className={inputClasses}
                  maxLength={2}
                />
              </label>
            </div>
          </div>

          <fieldset className="flex flex-col gap-2 border-t border-black/10 pt-4">
            <legend className={`${labelClasses} mb-1`}>
              Forma de envio
            </legend>
            {quotes.map((quote) => (
              <label
                key={quote.serviceId}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                  selectedServiceId === quote.serviceId
                    ? "border-black bg-black/5"
                    : "border-black/15 hover:bg-black/2"
                }`}
              >
                <input
                  type="radio"
                  name="shipping"
                  checked={selectedServiceId === quote.serviceId}
                  onChange={() => setSelectedServiceId(quote.serviceId)}
                  className="accent-black"
                />
                <span className="flex-1">
                  {quote.companyName} {quote.serviceName}
                  {quote.deliveryDays ? ` · ${quote.deliveryDays} dias` : ""}
                </span>
                <span className="font-medium">
                  {priceFormatter.format(quote.priceCents / 100)}
                </span>
              </label>
            ))}
          </fieldset>

          <button
            onClick={handleCheckout}
            disabled={
              loading ||
              !name ||
              !email ||
              !street ||
              !number ||
              !district ||
              !city ||
              !state
            }
            className={primaryButtonClasses}
          >
            {loading ? "Processando..." : "Finalizar compra"}
          </button>
        </>
      )}

      {error && <p className={errorTextClasses}>{error}</p>}
    </div>
  )
}
