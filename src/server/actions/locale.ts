"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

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
  revalidatePath("/", "layout")
}
