"use client"

import { useEffect, useRef, useState, useTransition } from "react"

import { set_locale } from "@actions"
import { useLocale, useT } from "@i18n/client"
import { LOCALES, type Locale } from "@utils"

import { CountryFlag } from "./CountryFlag"

// Flags stand for languages here: not exact (Spanish is spoken in many
// countries), but the clearest short icon for each.
const OPTIONS: Record<Locale, { flag: string; label: string }> = {
  pt: { flag: "BR", label: "Português" },
  es: { flag: "ES", label: "Español" },
  en: { flag: "US", label: "English" },
}

export function LanguageSwitcher() {
  const locale = useLocale()
  const t = useT()
  const [open, setOpen] = useState(false)
  const [, startTransition] = useTransition()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setOpen(false)
      } else if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", close)
    }
  }, [open])

  function choose(next: Locale) {
    setOpen(false)
    if (next !== locale) startTransition(() => set_locale(next))
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("header.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-9 cursor-pointer items-center gap-1 rounded-full pr-1.5 pl-2 transition-colors hover:bg-black/5"
      >
        <CountryFlag countryCode={OPTIONS[locale].flag} className="h-4 w-6 rounded-xs" />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="h-3.5 w-3.5 text-black/50"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-40 mt-2 w-40 overflow-hidden rounded-xl border border-black/10 bg-white py-1 shadow-lg"
        >
          {LOCALES.map((code) => (
            <li key={code} role="option" aria-selected={code === locale}>
              <button
                type="button"
                onClick={() => choose(code)}
                className={`flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-black/5 ${
                  code === locale ? "font-semibold text-black" : "text-black/70"
                }`}
              >
                <CountryFlag countryCode={OPTIONS[code].flag} className="h-4 w-6 rounded-xs" />
                {OPTIONS[code].label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
