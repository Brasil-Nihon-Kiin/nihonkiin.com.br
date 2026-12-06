"use client"

import { useEffect, useRef, useState, useTransition } from "react"

import { set_locale } from "@actions"
import { useLocale } from "@i18n/client"
import { cardClasses, inputClasses, labelClasses } from "@styles"
import { LOCALES, type Locale } from "@utils"

import { CountryFlag } from "./CountryFlag"

const LANGUAGES: Record<Locale, { flag: string; name: string }> = {
  pt: { flag: "BR", name: "Português" },
  es: { flag: "ES", name: "Español" },
  en: { flag: "US", name: "English" },
}

// Site-wide preferences. The language is saved on the profile (and in the
// cookie), so it applies on every device. A custom dropdown, because a native
// <select> can't show flags.
export function SettingsForm() {
  const locale = useLocale()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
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
    <section className={`flex flex-col gap-4 p-5 ${cardClasses}`}>
      <h2 className="text-xl font-bold tracking-tight text-black">Configurações do site</h2>
      <div className="flex flex-col gap-1.5">
        <span id="language-label" className={labelClasses}>
          Idioma
        </span>
        <div ref={ref} className="relative">
          <button
            type="button"
            aria-labelledby="language-label"
            aria-haspopup="listbox"
            aria-expanded={open}
            disabled={pending}
            onClick={() => setOpen((value) => !value)}
            className={`flex items-center gap-2.5 pr-4 text-left ${inputClasses}`}
          >
            <CountryFlag countryCode={LANGUAGES[locale].flag} className="h-4 w-6 rounded-xs" />
            <span className="flex-1">{LANGUAGES[locale].name}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-4 w-4 shrink-0 text-black/50"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
          {open && (
            <ul
              role="listbox"
              aria-labelledby="language-label"
              className="absolute left-0 z-40 mt-1 w-full overflow-hidden rounded-lg border border-black/10 bg-white py-1 shadow-lg"
            >
              {LOCALES.map((code) => (
                <li key={code} role="option" aria-selected={code === locale}>
                  <button
                    type="button"
                    onClick={() => choose(code)}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-black/5 ${
                      code === locale ? "font-semibold text-black" : "text-black/70"
                    }`}
                  >
                    <CountryFlag countryCode={LANGUAGES[code].flag} className="h-4 w-6 rounded-xs" />
                    {LANGUAGES[code].name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="text-xs text-black/50">Fica salvo na sua conta e vale em qualquer aparelho.</span>
      </div>
    </section>
  )
}
