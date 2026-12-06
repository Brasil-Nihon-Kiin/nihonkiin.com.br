import Image from "next/image"
import Link from "next/link"

import { AddToCartButton } from "./AddToCartButton"

export type ProductCardProps = {
  id: number
  slug: string
  name: string
  description: string
  priceCents: number
  imageUrl: string
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export function ProductCard({
  id,
  slug,
  name,
  description,
  priceCents,
  imageUrl,
}: ProductCardProps) {
  return (
    <div className="group flex w-full max-w-50 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative overflow-hidden">
        <Link
          href={`/produtos/${slug}`}
          className="relative block aspect-square w-full bg-neutral-100"
        >
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="200px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <AddToCartButton
          variant="icon"
          className="absolute right-2 bottom-2"
          productId={id}
          slug={slug}
          name={name}
          priceCents={priceCents}
          imageUrl={imageUrl}
        />
      </div>
      <Link href={`/produtos/${slug}`} className="flex flex-col gap-1 p-3">
        <h2 className="truncate text-sm font-semibold text-black">{name}</h2>
        <p className="text-sm font-medium text-black/70">
          {priceFormatter.format(priceCents / 100)}
        </p>
        <p className="line-clamp-2 text-xs text-black/50">{description}</p>
      </Link>
    </div>
  )
}
