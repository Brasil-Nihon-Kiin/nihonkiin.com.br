"use client"

import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"

import { useT } from "@i18n/client"

const subscribe = () => () => {}

// Cycles light → dark; "system" is the default until the first click.
export function ThemeToggle() {
  const t = useT()
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known on the client; render a placeholder on the server
  // so the markup matches and nothing flickers.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

  if (!mounted) return <div className="h-9 w-9" />

  const dark = resolvedTheme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? t("header.themeToLight") : t("header.themeToDark")}
      title={dark ? t("header.themeToLight") : t("header.themeToDark")}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-black/60 transition-colors hover:bg-black/5 hover:text-black"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        className="h-5 w-5"
      >
        {dark ? (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
          />
        ) : (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
          />
        )}
      </svg>
    </button>
  )
}
