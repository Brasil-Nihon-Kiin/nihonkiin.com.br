"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"

import { useT } from "@i18n/client"

export function UserMenu() {
  const t = useT()
  const { data: session, status } = useSession()

  if (status === "loading") return <div className="h-9 w-9" />

  if (!session) {
    return (
      <Link
        href="/entrar"
        className="inline-flex items-center justify-center rounded-lg border border-black/15 bg-white px-2.5 py-1 text-sm font-medium text-gray-600 transition hover:bg-black/5"
      >
        {t("header.signIn")}
      </Link>
    )
  }

  const displayName = session.user?.name ?? session.user?.email ?? t("header.account")
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <Link
      href="/conta"
      aria-label={t("header.account")}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-base font-medium text-white transition hover:opacity-90"
    >
      {initial}
    </Link>
  )
}
