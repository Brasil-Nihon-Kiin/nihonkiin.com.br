"use client"

import { useState } from "react"

import { useCart } from "@providers"

export type AddToCartButtonProps = {
  productId: number
  slug: string
  name: string
  priceCents: number
  imageUrl: string
  variant?: "full" | "icon"
  className?: string
}

export function AddToCartButton({
  productId,
  slug,
  name,
  priceCents,
  imageUrl,
  variant = "full",
  className,
}: AddToCartButtonProps) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleClick() {
    addItem({ productId, slug, name, priceCents, imageUrl })
    setAdded(true)
    setTimeout(() => setAdded(false), 1000)
  }

  if (variant === "icon") {
    return (
      <button
        onClick={handleClick}
        aria-label="Adicionar ao carrinho"
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-black shadow-md ring-1 ring-black/5 transition-all hover:scale-105 hover:cursor-pointer ${
          added ? "text-green-600" : ""
        } ${className ?? ""}`}
      >
        {added ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        )}
      </button>
    )
  }

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 hover:cursor-pointer ${className ?? ""}`}
    >
      {added ? (
        <>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
          Adicionado!
        </>
      ) : (
        "Adicionar ao carrinho"
      )}
    </button>
  )
}
