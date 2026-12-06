"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"

export function UserMenu() {
  const { data: session, status } = useSession()

  if (status === "loading") return <div className="h-8 w-8" />

  if (!session) {
    return (
      <Link
        href="/entrar"
        className="inline-flex items-center justify-center rounded-lg border border-black/15 bg-white px-2.5 py-1 text-sm font-medium text-gray-600 transition hover:bg-black/5"
      >
        Entrar
      </Link>
    )
  }

  const displayName = session.user?.name ?? session.user?.email ?? "Minha conta"
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <Link
      href="/conta"
      aria-label="Minha conta"
      className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-base font-medium text-white transition hover:opacity-90"
    >
      {initial}
    </Link>
  )
}
