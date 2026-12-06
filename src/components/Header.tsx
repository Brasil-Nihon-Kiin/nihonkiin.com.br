"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { LanguageSwitcher, ThemeToggle, UserMenu } from "@components"
import { useT } from "@i18n/client"
import type { MessageKey } from "@i18n/messages"
import { STORE_VISIBLE } from "../config"
import { useCart } from "@providers"

const ALL_NAV_LINKS: { href: string; labelKey: MessageKey; adminOnly?: boolean }[] = [
  // The store is only open to admins until it is ready.
  { href: "/produtos", labelKey: "nav.products", adminOnly: !STORE_VISIBLE },
  { href: "/liga", labelKey: "nav.league" },
  { href: "/classificacao", labelKey: "nav.standings" },
  { href: "/calendario", labelKey: "nav.calendar" },
  { href: "/artigos", labelKey: "nav.articles" },
  { href: "/sobre", labelKey: "nav.about" },
]

export function Header({ isAdmin = false }: { isAdmin?: boolean }) {
  const NAV_LINKS = ALL_NAV_LINKS.filter((link) => !link.adminOnly || isAdmin)
  const t = useT()
  const { totalQuantity } = useCart()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!mobileOpen) return

    function handleClickOutside(event: MouseEvent) {
      // Anything outside the dropdown closes it, including the other buttons
      // in the top row; the menu button itself toggles it.
      const target = event.target as Node
      if (!menuRef.current?.contains(target) && !menuButtonRef.current?.contains(target)) {
        setMobileOpen(false)
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
    }

    // Embedded iframes (the map) swallow mouse events, but focusing one blurs
    // the window.
    function handleBlur() {
      if (document.activeElement instanceof HTMLIFrameElement) setMobileOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    window.addEventListener("blur", handleBlur)
    return () => {
      window.removeEventListener("blur", handleBlur)
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [mobileOpen])

  return (
    <header
      className="relative border-b border-black/10 bg-neutral-50 px-4 py-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            ref={menuButtonRef}
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? t("header.closeMenu") : t("header.openMenu")}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:cursor-pointer hover:bg-black/5 lg:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="h-5 w-5"
            >
              {mobileOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
                />
              )}
            </svg>
          </button>
          <div className="flex items-center gap-10">
            <Link
              href="/"
              aria-label="Brasil Nihon Kiin"
              className="flex items-center gap-3 whitespace-nowrap"
            >
              {/* Black artwork; inverted to white in the dark theme. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-short.svg"
                alt=""
                width={252}
                height={65}
                className="h-5 w-auto dark:invert"
              />
            </Link>
            <nav className="hidden items-baseline gap-5 lg:flex">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-base font-medium transition-colors ${
                      active ? "text-black underline underline-offset-8" : "text-black hover:underline hover:underline-offset-8"
                    }`}
                  >
                    {t(link.labelKey)}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {(STORE_VISIBLE || isAdmin) && totalQuantity > 0 && (
            <Link
              href="/carrinho"
              aria-label="Carrinho"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.836l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.937-4.55 2.36-6.836a1.125 1.125 0 0 0-1.106-1.332H5.106M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
              </svg>
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-0.5 text-[9px] font-medium text-white ring-2 ring-neutral-50">
                {totalQuantity}
              </span>
            </Link>
          )}
          <ThemeToggle />
          <LanguageSwitcher />
          <UserMenu />
        </div>
      </div>

      {mobileOpen && (
        <nav ref={menuRef} className="absolute inset-x-0 top-full z-30 border-y border-black/10 bg-neutral-50 px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-black/5 text-black"
                      : "text-black/70 hover:bg-black/5 hover:text-black"
                  }`}
                >
                  {t(link.labelKey)}
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
