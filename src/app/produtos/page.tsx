import { eq } from "drizzle-orm"

import { db, productsTable } from "@db"

import { AddButton, ProductCard } from "@components"
import { notFound } from "next/navigation"
import { getContentEditor } from "@actions/content/auth"
import { STORE_VISIBLE } from "../../config"

// Admins only until the store opens (STORE_VISIBLE).
export default async function ProductsPage() {
  const editor = await getContentEditor()
  if (!STORE_VISIBLE && !editor) notFound()

  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.active, true))

  return (
    <main className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">Loja</h1>
          <p className="text-sm text-black/55">
            {products.length} produto{products.length === 1 ? "" : "s"}{" "}
            disponíve{products.length === 1 ? "l" : "is"}
          </p>
        </div>
        {editor && <AddButton href="/produtos/novo" label="Novo produto" />}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,12.5rem)] justify-center gap-5">
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            id={product.id}
            slug={product.slug}
            name={product.name}
            description={product.description}
            priceCents={product.priceCents}
            imageUrl={product.imageUrl ?? "/placeholder.png"}
          />
        ))}
      </div>
    </main>
  )
}
