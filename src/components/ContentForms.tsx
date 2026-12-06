"use client"

import { useActionState } from "react"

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
}

export function ArticleForm({ initial = {} }: { initial?: ArticleFormValues }) {
  const [state, action, pending] = useActionState<SaveArticleState, FormData>(
    save_article,
    {},
  )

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
        <input name="coverImageUrl" type="url" defaultValue={initial.coverImageUrl ?? ""} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Texto</span>
        <textarea name="content" required rows={14} defaultValue={initial.content} className={inputClasses} />
        <span className="text-xs text-black/50">Uma linha em branco separa os parágrafos.</span>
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
        <select name="articleId" defaultValue={initial.articleId ?? ""} className={inputClasses}>
          <option value="">Nenhum</option>
          {articles.map((article) => (
            <option key={article.id} value={article.id}>
              {article.title}
            </option>
          ))}
        </select>
      </label>
      {state.errorCode && <p className={errorTextClasses}>{EVENT_ERRORS[state.errorCode]}</p>}
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Salvar evento"}
      </button>
    </form>
  )
}
