"use client"

import { signIn } from "next-auth/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { useT } from "@i18n/client"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
  secondaryButtonClasses,
} from "@styles"

export default function LoginPage() {
  const t = useT()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(t("login.error"))
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">{t("login.title")}</h1>
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col gap-4 p-6 ${cardClasses}`}
      >
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>{t("login.email")}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClasses}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>{t("login.password")}</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClasses}
            required
          />
        </label>
        <div className="flex items-center justify-between">
          <Link href="/cadastro" className={secondaryButtonClasses}>
            {t("login.signUp")}
          </Link>
          <button type="submit" disabled={loading} className={primaryButtonClasses}>
            {loading ? t("login.submitting") : t("login.submit")}
          </button>
        </div>
        {error && <p className={errorTextClasses}>{error}</p>}
      </form>
      <p className="text-center text-sm text-black/70">
        <Link href="/esqueci-minha-senha" className="font-medium text-black underline">
          {t("login.forgot")}
        </Link>
      </p>
    </main>
  )
}
