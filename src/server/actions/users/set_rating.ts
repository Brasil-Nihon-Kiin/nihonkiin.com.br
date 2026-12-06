"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { db, usersTable } from "@db"
import { getCurrentAdmin } from "@server/auth/session"
import { parseRating } from "@utils"

export type SetRatingState = {
  errorCode?: "not_authorized" | "invalid_rating" | "not_found"
  saved?: boolean
}

// Admins only: sets anyone's rating (their own included).
export async function set_rating(
  _prevState: SetRatingState,
  formData: FormData,
): Promise<SetRatingState> {
  if (!(await getCurrentAdmin())) return { errorCode: "not_authorized" }

  const parsed = parseRating(String(formData.get("rating") ?? ""))
  if (!parsed.ok) return { errorCode: "invalid_rating" }

  const userId = String(formData.get("userId") ?? "")
  const updated = await db
    .update(usersTable)
    .set({ rating: parsed.value })
    .where(eq(usersTable.id, userId))
    .returning({ id: usersTable.id })
  if (updated.length === 0) return { errorCode: "not_found" }

  revalidatePath("/usuario/[username]", "page")
  revalidatePath("/classificacao")
  revalidatePath("/liga")
  revalidatePath("/conta")
  return { saved: true }
}
