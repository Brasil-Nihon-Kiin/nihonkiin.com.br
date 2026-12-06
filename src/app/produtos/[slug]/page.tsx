import { eq } from "drizzle-orm"
import Image from "next/image"
import { notFound } from "next/navigation"

import { db, productsTable } from "@db"

import { AddToCartButton, ShippingEstimate } from "@components"
import { getCurrentAdmin } from "@server/auth/session"
import { STORE_VISIBLE } from "../../../config"

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

type ProductPageProps = {
  params: Promise<{ slug: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  if (!STORE_VISIBLE && !(await getCurrentAdmin())) notFound()
  const { slug } = await params

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.slug, slug))

  if (!product) notFound()

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 sm:flex-row sm:gap-10">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100 sm:w-1/2">
        <Image
          src={product.imageUrl ?? "/placeholder.png"}
          alt={product.name}
          fill
          sizes="(min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col items-start gap-4 text-left">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-black">
            {product.name}
          </h1>
          <p className="text-xl font-semibold text-black/80">
            {priceFormatter.format(product.priceCents / 100)}
          </p>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
            product.stockQuantity > 0
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              product.stockQuantity > 0 ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          {product.stockQuantity > 0
            ? `${product.stockQuantity} em estoque`
            : "Fora de estoque"}
        </span>
        <p className="text-black/70">{product.description}</p>
        <AddToCartButton
          variant="full"
          productId={product.id}
          slug={product.slug}
          name={product.name}
          priceCents={product.priceCents}
          imageUrl={product.imageUrl ?? "/placeholder.png"}
        />
        <ShippingEstimate productId={product.id} />
      </div>
    </main>
  )
}
