import { eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { articlesTable, db } from "@db"

import { ArticleViewTracker } from "@components"

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" })
const viewsFormatter = new Intl.NumberFormat("pt-BR")

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params

  const [article] = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.slug, slug))

  if (!article) notFound()

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ArticleViewTracker slug={article.slug} />

      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-black">
          {article.title}
        </h1>
        <div className="flex flex-col gap-1 text-base text-gray-700">
          <p className="font-semibold">
            {viewsFormatter.format(article.views)} visualizaç
            {article.views === 1 ? "ão" : "ões"}
          </p>
          <p className="">{dateFormatter.format(article.publishedAt)}</p>
          <p className="font-bold">{article.author}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 text-black/80">
        {article.content.split("\n\n").map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </main>
  )
}
