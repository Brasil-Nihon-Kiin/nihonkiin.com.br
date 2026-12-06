import { notFound } from "next/navigation"

import { getContentEditor } from "@actions/content/auth"
import { ProductForm } from "@components"

export default async function NewProductPage() {
  if (!(await getContentEditor())) notFound()

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Novo produto</h1>
      <ProductForm />
    </main>
  )
}
