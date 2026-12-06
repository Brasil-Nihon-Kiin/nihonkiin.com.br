"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { inputClasses } from "@styles"
import { countries, countryName, guessCountry } from "@utils"

import { CountryFlag } from "./CountryFlag"

// Country dropdown with flags and a search box. Controlled (the value lives
// here and goes to the form through a hidden input), so it keeps what was
// chosen after the form is submitted. An empty profile starts on the country
// guessed from the browser (Brazil for Brazilian time zones or pt-BR).
const subscribe = () => () => {}

// The browser's guess; null on the server and for anyone not in Brazil.
function useGuessedCountry(): string | null {
  return useSyncExternalStore(
    subscribe,
    () =>
      guessCountry({
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        languages: navigator.languages ?? [navigator.language],
      }),
    () => null,
  )
}

export function CountryPicker({ initial }: { initial: string | null }) {
  // `chosen` is null until the user picks (or clears) something; until then an
  // empty profile shows the guess.
  const [chosen, setChosen] = useState<string | null>(null)
  const guess = useGuessedCountry()
  const value = chosen ?? initial ?? guess ?? ""
  const setValue = setChosen
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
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

  const needle = query.trim().toLowerCase()
  const shown = needle ? countries.filter((item) => item.name.toLowerCase().includes(needle)) : countries

  function choose(code: string) {
    setValue(code)
    setOpen(false)
    setQuery("")
  }

  return (
    <div ref={ref} className="relative">
      <input type="hidden" name="country" value={value} />
      <button
        type="button"
        id="country-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex items-center gap-2.5 pr-4 text-left ${inputClasses}`}
      >
        {value ? (
          <>
            <CountryFlag countryCode={value} className="h-4 w-6 rounded-xs" />
            <span className="flex-1">{countryName(value)}</span>
          </>
        ) : (
          <span className="flex-1 text-black/50">—</span>
        )}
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
        <div className="absolute left-0 z-40 mt-1 w-full overflow-hidden rounded-lg border border-black/10 bg-white shadow-lg">
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar país"
            className="w-full border-b border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none placeholder:text-black/35"
          />
          <ul role="listbox" aria-labelledby="country-button" className="max-h-64 overflow-y-auto py-1">
            <li role="option" aria-selected={!value}>
              <button
                type="button"
                onClick={() => choose("")}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-black/60 transition-colors hover:bg-black/5"
              >
                — Nenhum
              </button>
            </li>
            {shown.map((item) => (
              <li key={item.code} role="option" aria-selected={item.code === value}>
                <button
                  type="button"
                  onClick={() => choose(item.code)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-black/5 ${
                    item.code === value ? "font-semibold text-black" : "text-black/70"
                  }`}
                >
                  <CountryFlag countryCode={item.code} className="h-4 w-6 shrink-0 rounded-xs" />
                  {item.name}
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="px-3 py-2 text-sm text-black/50">Nenhum resultado.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
