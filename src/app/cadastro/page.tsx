"use client"

import { signIn } from "next-auth/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => null)
      setError(data?.error ?? "Não foi possível criar a conta")
      setLoading(false)
      return
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(
        "Conta criada, mas não foi possível entrar automaticamente. Tente entrar.",
      )
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">
        Criar conta
      </h1>
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col gap-4 p-6 ${cardClasses}`}
      >
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Nome</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClasses}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>E-mail</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClasses}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Senha</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClasses}
            required
            minLength={8}
          />
        </label>
        <button type="submit" disabled={loading} className={primaryButtonClasses}>
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
        {error && <p className={errorTextClasses}>{error}</p>}
      </form>
      <p className="text-center text-sm text-black/70">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-medium text-black underline">
          Entrar
        </Link>
      </p>
    </main>
  )
}
