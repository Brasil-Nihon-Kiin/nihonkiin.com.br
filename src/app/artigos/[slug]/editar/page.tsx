import { eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { delete_article } from "@actions"
import { getContentEditor } from "@actions/content/auth"
import { articlesTable, db } from "@db"
import { ArticleForm } from "@components"
import { secondaryButtonClasses } from "@styles"

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  if (!(await getContentEditor())) notFound()

  const { slug } = await params
  const [article] = await db.select().from(articlesTable).where(eq(articlesTable.slug, slug))
  if (!article) notFound()

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Editar artigo</h1>
      <ArticleForm initial={article} />
      <form action={delete_article} className="border-t border-black/10 pt-4">
        <input type="hidden" name="id" value={article.id} />
        <button type="submit" className={`${secondaryButtonClasses} text-red-700`}>
          Excluir artigo
        </button>
      </form>
    </main>
  )
}
