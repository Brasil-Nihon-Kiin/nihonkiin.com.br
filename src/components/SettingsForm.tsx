"use client"

import { useTransition } from "react"

import { set_locale } from "@actions"
import { useLocale } from "@i18n/client"
import { cardClasses, inputClasses, labelClasses } from "@styles"
import { LOCALES, type Locale } from "@utils"

const LANGUAGE_NAMES: Record<Locale, string> = {
  pt: "Português",
  es: "Español",
  en: "English",
}

// Site-wide preferences. The language is saved on the profile (and in the
// cookie), so it applies on every device.
export function SettingsForm() {
  const locale = useLocale()
  const [pending, startTransition] = useTransition()

  return (
    <section className={`flex flex-col gap-4 p-5 ${cardClasses}`}>
      <h2 className="text-xl font-bold tracking-tight text-black">Configurações do site</h2>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Idioma</span>
        <select
          value={locale}
          disabled={pending}
          onChange={(event) => startTransition(() => set_locale(event.target.value))}
          className={inputClasses}
        >
          {LOCALES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_NAMES[code]}
            </option>
          ))}
        </select>
        <span className="text-xs text-black/50">Fica salvo na sua conta e vale em qualquer aparelho.</span>
      </label>
    </section>
  )
}
