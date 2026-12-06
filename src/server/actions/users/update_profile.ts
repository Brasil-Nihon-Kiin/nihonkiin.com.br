"use server"

import { revalidatePath } from "next/cache"

import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { parseProfileForm } from "@utils"

export type UpdateProfileState = {
  errorCode?: "not_signed_in" | "invalid_fields"
  saved?: boolean
}

export async function update_profile(
  _prevState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const user = await getCurrentUser()
  if (!user) return { errorCode: "not_signed_in" }

  const parsed = parseProfileForm(formData)
  if (!parsed.ok) return { errorCode: "invalid_fields" }

  await db.update(usersTable).set(parsed.value).where(eq(usersTable.id, user.id))

  revalidatePath("/conta")
  revalidatePath(`/usuarios/${user.id}`)
  return { saved: true }
}
