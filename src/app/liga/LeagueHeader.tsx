"use client"

import { useState, useTransition } from "react"

import { update_league } from "@actions/leagues/update_league"
import { ArticleMarkdown } from "@components/ArticleMarkdown"
import { inputClasses, primaryButtonClasses, secondaryButtonClasses } from "@styles"

const DEFAULT_DESCRIPTION = "Uma liga com compensação, onde todos são bem-vindos."

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-black/50 transition-colors hover:bg-black/5 hover:text-black"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125"
        />
      </svg>
    </button>
  )
}

// The league's title and description, each with an edit button for moderators.
// The description is Markdown.
export function LeagueHeader({
  league,
  canEdit,
}: {
  league: { id: number; title: string; description: string | null } | null
  canEdit: boolean
}) {
  const [editing, setEditing] = useState<"title" | "description" | null>(null)
  const [draft, setDraft] = useState("")
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()

  function start(field: "title" | "description") {
    if (!league) return
    setDraft(field === "title" ? league.title : (league.description ?? ""))
    setFailed(false)
    setEditing(field)
  }

  function save() {
    if (!league || !editing) return
    const field = editing
    startTransition(async () => {
      const result = await update_league(league.id, field, draft)
      if (result.ok) setEditing(null)
      else setFailed(true)
    })
  }

  const actions = (
    <div className="flex gap-2">
      <button type="button" onClick={save} disabled={pending} className={primaryButtonClasses}>
        {pending ? "Salvando..." : "Salvar"}
      </button>
      <button type="button" onClick={() => setEditing(null)} disabled={pending} className={secondaryButtonClasses}>
        Cancelar
      </button>
    </div>
  )

  return (
    <div className="flex w-full flex-col items-center gap-3 text-center">
      {editing === "title" ? (
        <div className="flex w-full max-w-md flex-col items-center gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={120}
            aria-label="Título da liga"
            className={`text-center ${inputClasses}`}
          />
          {actions}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <h1 className="text-3xl font-black tracking-tight">{league?.title ?? "Liga"}</h1>
          {canEdit && league && <EditButton label="Editar título" onClick={() => start("title")} />}
        </div>
      )}

      {league && editing === "description" ? (
        <div className="flex w-full max-w-xl flex-col items-start gap-2 text-left">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={2000}
            rows={5}
            aria-label="Descrição da liga"
            className={inputClasses}
          />
          <span className="text-xs text-black/50">
            Aceita Markdown: **negrito**, *itálico*, [texto](link), listas. Em branco volta ao texto padrão.
          </span>
          {actions}
        </div>
      ) : (
        <div className="flex max-w-xl items-start gap-1">
          <div className="text-black/60">
            <ArticleMarkdown content={league?.description || DEFAULT_DESCRIPTION} boards={false} />
          </div>
          {canEdit && league && <EditButton label="Editar descrição" onClick={() => start("description")} />}
        </div>
      )}
      {failed && <p className="text-sm text-red-700">Não foi possível salvar. Confira o texto e tente de novo.</p>}
    </div>
  )
}
