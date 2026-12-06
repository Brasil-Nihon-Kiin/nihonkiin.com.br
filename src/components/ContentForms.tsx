"use client"

import { useActionState, useRef, useState } from "react"
import { Select } from "./Select"

import {
  save_article,
  save_event,
  type SaveArticleState,
  type SaveEventState,
} from "@actions"
import {
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"

const ARTICLE_ERRORS: Record<string, string> = {
  not_authorized: "Só administradores podem editar artigos.",
  invalid_fields: "Confira os campos: título e texto são obrigatórios.",
  slug_taken: "Já existe um artigo com esse endereço (slug).",
}

const EVENT_ERRORS: Record<string, string> = {
  not_authorized: "Só administradores podem editar eventos.",
  invalid_fields: "Confira os campos: título e data de início são obrigatórios, e o fim não pode ser antes do início.",
  unknown_article: "O artigo escolhido não existe mais.",
}

export type ArticleFormValues = {
  id?: number
  title?: string
  slug?: string
  excerpt?: string
  author?: string
  coverImageUrl?: string | null
  content?: string
  draft?: boolean
}

// Uploads one image and returns its URL.
async function uploadImage(file: File): Promise<string> {
  const body = new FormData()
  body.set("file", file)
  const response = await fetch("/api/images", { method: "POST", body })
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({ error: "" }))
    throw new Error(
      error === "bad_type"
        ? "Use uma imagem PNG, JPEG, GIF ou WebP."
        : error === "bad_size"
          ? "A imagem precisa ter até 4 MB."
          : "Não foi possível enviar a imagem.",
    )
  }
  return (await response.json()).url
}

export function ImagePicker({ label, onUploaded }: { label: string; onUploaded: (url: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-1">
      <label className="inline-flex cursor-pointer self-start rounded-lg border border-black/15 bg-white px-3 py-1.5 text-sm font-medium text-black transition hover:bg-black/5">
        {busy ? "Enviando..." : label}
        <input
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          disabled={busy}
          className="sr-only"
          onChange={async (event) => {
            const input = event.currentTarget
            const file = input.files?.[0]
            if (!file) return
            setBusy(true)
            setError(null)
            try {
              onUploaded(await uploadImage(file))
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Erro ao enviar.")
            } finally {
              setBusy(false)
              input.value = ""
            }
          }}
        />
      </label>
      {error && <span className="text-sm text-red-700">{error}</span>}
    </div>
  )
}

export function ArticleForm({ initial = {} }: { initial?: ArticleFormValues }) {
  const [state, action, pending] = useActionState<SaveArticleState, FormData>(
    save_article,
    {},
  )
  const contentRef = useRef<HTMLTextAreaElement>(null)
  const coverRef = useRef<HTMLInputElement>(null)

  return (
    <form action={action} className="flex flex-col gap-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Título</span>
        <input name="title" required maxLength={200} defaultValue={initial.title} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Endereço (slug)</span>
        <input
          name="slug"
          defaultValue={initial.slug}
          placeholder="gerado a partir do título se ficar em branco"
          className={inputClasses}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Autor</span>
        <input name="author" defaultValue={initial.author} placeholder="Brasil Nihon Kiin" className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Resumo</span>
        <textarea name="excerpt" rows={2} maxLength={500} defaultValue={initial.excerpt} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Link da imagem de capa (opcional)</span>
        <input ref={coverRef} name="coverImageUrl" defaultValue={initial.coverImageUrl ?? ""} className={inputClasses} />
        <ImagePicker
          label="Enviar imagem de capa"
          onUploaded={(url) => {
            if (coverRef.current) coverRef.current.value = url
          }}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Texto</span>
        <textarea ref={contentRef} name="content" required rows={14} defaultValue={initial.content} className={inputClasses} />
        <span className="text-xs text-black/50">
          Markdown: linha em branco separa parágrafos; **negrito**, *itálico*, ## título, [texto](link).
        </span>
        <button
          type="button"
          className="self-start text-sm text-black underline"
          onClick={() => {
            const area = contentRef.current
            if (!area) return
            area.setRangeText("\n\n```sgf\n(;GM[1]SZ[19]PB[Preto]PW[Branco];B[pd];W[dd];B[pp];W[dp])\n```\n\n", area.selectionStart, area.selectionEnd, "end")
          }}
        >
          Inserir tabuleiro de Go (SGF)
        </button>
        <span className="text-xs text-black/50">
          Cole o SGF inteiro entre as linhas ```sgf e ```, ou um link https para um arquivo .sgf.
        </span>
        <ImagePicker
          label="Inserir imagem no texto"
          onUploaded={(url) => {
            const area = contentRef.current
            if (!area) return
            area.setRangeText(`\n\n![](${url})\n\n`, area.selectionStart, area.selectionEnd, "end")
          }}
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-black">
        <input type="checkbox" name="draft" defaultChecked={initial.draft ?? false} />
        Rascunho (só administradores veem)
      </label>
      {state.errorCode && <p className={errorTextClasses}>{ARTICLE_ERRORS[state.errorCode]}</p>}
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Salvar artigo"}
      </button>
    </form>
  )
}

export type EventFormValues = {
  id?: number
  title?: string
  location?: string | null
  description?: string
  startsAt?: string
  endsAt?: string
  articleId?: number | null
  recurrence?: string
  recurrenceUntil?: string
}

export function EventForm({
  initial = {},
  articles,
}: {
  initial?: EventFormValues
  articles: { id: number; title: string }[]
}) {
  const [state, action, pending] = useActionState<SaveEventState, FormData>(
    save_event,
    {},
  )

  return (
    <form action={action} className="flex flex-col gap-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Título</span>
        <input name="title" required maxLength={200} defaultValue={initial.title} className={inputClasses} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Início (horário de Brasília)</span>
          <input name="startsAt" type="datetime-local" required defaultValue={initial.startsAt} className={inputClasses} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Fim (opcional)</span>
          <input name="endsAt" type="datetime-local" defaultValue={initial.endsAt} className={inputClasses} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Repetir</span>
          <Select
            name="recurrence"
            placeholder="Não repete"
            defaultValue={initial.recurrence ?? "none"}
            options={[
              { value: "none", label: "Não repete" },
              { value: "daily", label: "Todos os dias" },
              { value: "weekly", label: "Toda semana" },
              { value: "biweekly", label: "A cada duas semanas" },
              { value: "monthly", label: "Todo mês (mesmo dia)" },
            ]}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Repetir até (opcional)</span>
          <input name="recurrenceUntil" type="date" defaultValue={initial.recurrenceUntil} className={inputClasses} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Local</span>
        <input name="location" maxLength={200} defaultValue={initial.location ?? ""} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Descrição</span>
        <textarea name="description" rows={3} maxLength={2000} defaultValue={initial.description} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Artigo relacionado</span>
        <Select
          name="articleId"
          clearable
          placeholder="Nenhum"
          defaultValue={String(initial.articleId ?? "")}
          options={articles.map((article) => ({ value: String(article.id), label: article.title }))}
        />
      </label>
      {state.errorCode && <p className={errorTextClasses}>{EVENT_ERRORS[state.errorCode]}</p>}
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Salvar evento"}
      </button>
    </form>
  )
}
