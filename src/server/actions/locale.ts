"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

import { eq } from "drizzle-orm"

import { db, usersTable } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { isLocale, LOCALE_COOKIE } from "@utils"

const ONE_YEAR = 60 * 60 * 24 * 365

export async function set_locale(locale: string) {
  if (!isLocale(locale)) return

  const cookieStore = await cookies()
  cookieStore.set(LOCALE_COOKIE, locale, {
    maxAge: ONE_YEAR,
    path: "/",
    sameSite: "lax",
  })

  // Signed-in users keep the choice on their profile, so it follows them
  // across devices; the cookie covers everyone else.
  const user = await getCurrentUser()
  if (user) await db.update(usersTable).set({ locale }).where(eq(usersTable.id, user.id))

  revalidatePath("/", "layout")
}
