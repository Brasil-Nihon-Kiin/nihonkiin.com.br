"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"

import { useT } from "@i18n/client"

export function UserMenu() {
  const t = useT()
  const { data: session, status } = useSession()

  if (status === "loading") return <div className="h-9 w-9 animate-pulse rounded-lg bg-black/10" />

  if (!session) {
    return (
      <Link
        href="/entrar"
        aria-label={t("header.signIn")}
        title={t("header.signIn")}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-black transition-colors hover:bg-black/5"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <circle cx="12" cy="8" r="3.75" />
          <path d="M4.5 20.25a7.5 7.5 0 0 1 15 0Z" />
        </svg>
      </Link>
    )
  }

  const displayName = session.user?.name ?? session.user?.email ?? t("header.account")
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <Link
      href="/conta"
      aria-label={t("header.account")}
      className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-[11px] font-medium text-white">
        {initial}
      </span>
    </Link>
  )
}
