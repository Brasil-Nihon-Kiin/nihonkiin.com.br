"use client"

import { useEffect, useId, useRef, useState } from "react"

import { inputClasses } from "@styles"

export type SelectOption = { value: string; label: string }

type SelectProps = {
  name: string
  options: SelectOption[]
  placeholder: string
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
  required?: boolean
  /** Extra classes for the wrapper (width, flex). */
  className?: string
  /** Allow picking "nothing" (shows the placeholder as the first option). */
  clearable?: boolean
}

// Our own dropdown, in place of the browser's native <select>, which looks
// different on every system and can't be themed. Submits through a hidden input
// so it works inside any <form action>.
export function Select({
  name,
  options,
  placeholder,
  defaultValue = "",
  value: controlled,
  onChange,
  required,
  className = "",
  clearable,
}: SelectProps) {
  const [inner, setInner] = useState(defaultValue)
  const value = controlled ?? inner
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listId = useId()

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

  function choose(next: string) {
    setInner(next)
    onChange?.(next)
    setOpen(false)
  }

  const selected = options.find((option) => option.value === value)
  const items = clearable ? [{ value: "", label: placeholder }, ...options] : options

  return (
    <div ref={ref} className={`relative ${className}`}>
      <input
        name={name}
        value={value}
        required={required}
        readOnly
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className={`flex items-center gap-2 pr-3 text-left ${inputClasses}`}
      >
        <span className={`flex-1 truncate ${selected ? "" : "text-black/40"}`}>
          {selected?.label ?? placeholder}
        </span>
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
          id={listId}
          role="listbox"
          className="absolute left-0 z-40 mt-1 max-h-64 min-w-full overflow-auto rounded-lg border border-black/10 bg-white py-1 shadow-lg"
        >
          {items.map((option) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                onClick={() => choose(option.value)}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm whitespace-nowrap transition-colors hover:bg-black/5 ${
                  option.value === value ? "font-semibold text-black" : "text-black/70"
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
