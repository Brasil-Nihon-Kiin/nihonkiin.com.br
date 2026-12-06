"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { db, productsTable } from "@db"
import { getContentEditor } from "@actions/content/auth"
import { parseProductForm } from "@utils"

export type SaveProductState = {
  errorCode?: "not_authorized" | "invalid_fields" | "slug_taken"
}

// Creates a store product. Admins only, checked here and not just on the page.
export async function save_product(
  _prevState: SaveProductState,
  formData: FormData,
): Promise<SaveProductState> {
  if (!(await getContentEditor())) return { errorCode: "not_authorized" }

  const parsed = parseProductForm(formData)
  if (!parsed.ok) return { errorCode: "invalid_fields" }

  const [clash] = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.slug, parsed.value.slug))
  if (clash) return { errorCode: "slug_taken" }

  await db.insert(productsTable).values(parsed.value)

  revalidatePath("/produtos")
  revalidatePath("/")
  redirect(`/produtos/${parsed.value.slug}`)
}
