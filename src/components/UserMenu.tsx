"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"

import { useT } from "@i18n/client"
import { Avatar } from "./Avatar"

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
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          {/* An arrow going into a doorway. */}
          <path d="M15 3h3.75A2.25 2.25 0 0 1 21 5.25v13.5A2.25 2.25 0 0 1 18.75 21H15" />
          <path d="M10.5 7.5 15 12l-4.5 4.5M15 12H3" />
        </svg>
      </Link>
    )
  }

  const displayName = session.user?.name ?? session.user?.email ?? t("header.account")

  return (
    <Link
      href="/conta"
      aria-label={t("header.account")}
      className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
    >
      <Avatar name={displayName} src={session.user?.image} className="h-7 w-7 text-sm" />
    </Link>
  )
}
