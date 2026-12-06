import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { get_suggestions } from "@actions"
import { ArticleMarkdown } from "@components/ArticleMarkdown"
import { getCurrentAdmin } from "@server/auth/session"
import { cardClasses } from "@styles"

export const metadata: Metadata = { title: "Sugestões | Brasil Nihon Kiin" }
export const dynamic = "force-dynamic"

// What visitors sent through the form on the About page. Admins only.
export default async function SuggestionsPage() {
  if (!(await getCurrentAdmin())) notFound()
  const suggestions = await get_suggestions()

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight text-black">Sugestões recebidas</h1>
      {suggestions.length === 0 && <p className="text-black/55">Nenhuma sugestão ainda.</p>}
      {suggestions.map((item) => (
        <article key={item.id} className={`flex flex-col gap-2 p-5 ${cardClasses}`}>
          <header className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <a href={`mailto:${item.email}`} className="font-medium text-black hover:underline">
              {item.email}
            </a>
            <time className="text-black/50">{item.createdAt.toLocaleString("pt-BR")}</time>
          </header>
          <ArticleMarkdown content={item.description} boards={false} />
        </article>
      ))}
    </main>
  )
}
