"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { db, eventsTable } from "@db"

import { getContentEditor } from "./auth"

export async function delete_event(formData: FormData) {
  if (!(await getContentEditor())) return

  const id = Number(formData.get("id"))
  if (!Number.isInteger(id)) return

  await db.delete(eventsTable).where(eq(eventsTable.id, id))

  revalidatePath("/calendario")
  revalidatePath("/")
  redirect("/calendario")
}
