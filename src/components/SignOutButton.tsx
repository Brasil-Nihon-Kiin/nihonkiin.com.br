"use client"

import { signOut } from "next-auth/react"

import { secondaryButtonClasses } from "@styles"

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut()}
      className={`px-3.5 py-1.5 text-sm ${secondaryButtonClasses}`}
    >
      Sair
    </button>
  )
}
