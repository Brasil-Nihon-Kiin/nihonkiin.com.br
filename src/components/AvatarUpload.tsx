"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"

import { Avatar } from "./Avatar"
import { cardClasses, errorTextClasses, labelClasses } from "@styles"

const ERRORS: Record<string, string> = {
  bad_size: "A imagem é grande demais (máximo 4 MB antes da compressão).",
  bad_type: "Use uma imagem PNG, JPEG, GIF ou WebP.",
}

// Profile picture: picks a file, the server crops it to a square and
// compresses it to at most 200 KB.
export function AvatarUpload({ name, src }: { name: string; src: string | null }) {
  const router = useRouter()
  const { update } = useSession()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function finish(response: Response) {
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      setError(ERRORS[body.error] ?? "Não foi possível salvar a foto.")
    } else {
      // Refresh the page and the session, so the nav bar picks it up too.
      await update()
      router.refresh()
    }
    setBusy(false)
  }

  async function upload(file: File) {
    setBusy(true)
    setError(null)
    const body = new FormData()
    body.set("file", file)
    await finish(await fetch("/api/avatar", { method: "POST", body }))
  }

  async function remove() {
    setBusy(true)
    setError(null)
    await finish(await fetch("/api/avatar", { method: "DELETE" }))
  }

  return (
    <div className={`flex items-center gap-4 p-5 ${cardClasses}`}>
      <Avatar name={name} src={src} className="h-20 w-20 text-3xl" />
      <div className="flex flex-col gap-1.5">
        <span className={labelClasses}>Foto de perfil</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="cursor-pointer rounded-lg border border-black/15 px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-black/5 disabled:opacity-50"
          >
            {busy ? "Enviando..." : "Enviar foto"}
          </button>
          {src && (
            <button
              type="button"
              disabled={busy}
              onClick={remove}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm text-black/60 transition-colors hover:bg-black/5 disabled:opacity-50"
            >
              Remover
            </button>
          )}
        </div>
        <span className="text-xs text-black/50">
          Fotos grandes são recortadas em quadrado e reduzidas para até 200 KB.
        </span>
        {error && <p className={errorTextClasses}>{error}</p>}
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (file) void upload(file)
          }}
        />
      </div>
    </div>
  )
}
