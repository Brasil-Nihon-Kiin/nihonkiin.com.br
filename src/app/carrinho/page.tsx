"use client"

import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"

import { CheckoutForm } from "@components"
import { useCart } from "@providers"
import { cardClasses, primaryButtonClasses } from "@styles"

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export default function CartPage() {
  const { items, removeItem, setQuantity, totalCents, clear } = useCart()
  const { data: session, status } = useSession()

  if (items.length === 0) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-16 text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          className="h-16 w-16 text-black/20"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 3h1.386c.51 0 .955.343 1.087.836l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.937-4.55 2.36-6.836a1.125 1.125 0 0 0-1.106-1.332H5.106M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
          />
        </svg>
        <p className="text-black/60">Seu carrinho está vazio.</p>
        <Link href="/produtos" className={primaryButtonClasses}>
          Ver produtos
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <h1 className="text-2xl font-bold tracking-tight text-black">
        Seu carrinho
      </h1>

      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item.productId}
            className={`flex items-center gap-4 p-3 ${cardClasses}`}
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="font-medium text-black">{item.name}</p>
              <p className="text-sm text-black/55">
                {priceFormatter.format(item.priceCents / 100)}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-black/10 p-1">
              <button
                onClick={() => setQuantity(item.productId, item.quantity - 1)}
                aria-label="Diminuir quantidade"
                className="flex h-7 w-7 items-center justify-center rounded-full text-black/70 transition hover:bg-black/5 hover:text-black"
              >
                −
              </button>
              <span className="w-5 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <button
                onClick={() => setQuantity(item.productId, item.quantity + 1)}
                aria-label="Aumentar quantidade"
                className="flex h-7 w-7 items-center justify-center rounded-full text-black/70 transition hover:bg-black/5 hover:text-black"
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeItem(item.productId)}
              className="text-sm text-red-600 transition hover:text-red-800"
            >
              Remover
            </button>
          </li>
        ))}
      </ul>

      <div
        className={`flex items-center justify-between p-4 ${cardClasses}`}
      >
        <span className="text-sm text-black/60">Subtotal</span>
        <span className="text-xl font-bold text-black">
          {priceFormatter.format(totalCents / 100)}
        </span>
      </div>

      {status !== "loading" && !session ? (
        <div
          className={`flex flex-col items-center gap-3 p-6 text-center ${cardClasses}`}
        >
          <p className="text-black/70">
            Você precisa entrar na sua conta para finalizar a compra.
          </p>
          <Link href="/entrar" className={primaryButtonClasses}>
            Entrar
          </Link>
        </div>
      ) : (
        <CheckoutForm
          items={items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          }))}
          onSuccess={clear}
        />
      )}
    </main>
  )
}
