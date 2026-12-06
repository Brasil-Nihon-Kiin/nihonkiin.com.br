import { eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { articlesTable, db } from "@db"

import { getT } from "@i18n/server"
import { getContentEditor } from "@actions/content/auth"
import { getArticleComments } from "@actions/comments/get_article_comments"
import { getCurrentUser } from "@server/auth/session"
import { ArticleComments, ArticleMarkdown, ArticleViewTracker } from "@components"
import Link from "next/link"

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

  const editor = await getContentEditor()
  const viewer = await getCurrentUser()
  const comments = await getArticleComments(article.id, viewer?.id)
  const { t, intlLocale } = await getT()
  const dateFormatter = new Intl.DateTimeFormat(intlLocale, { dateStyle: "long" })
  const viewsFormatter = new Intl.NumberFormat(intlLocale)

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ArticleViewTracker slug={article.slug} />

      {editor && (
        <Link
          href={`/artigos/${article.slug}/editar`}
          className="self-start text-sm font-medium text-black/70 underline hover:text-black"
        >
          Editar artigo
        </Link>
      )}

      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-black">
          {article.title}
        </h1>
        <div className="flex flex-col gap-1 text-base text-gray-700">
          <p className="font-semibold">
            {viewsFormatter.format(article.views)}{" "}
            {article.views === 1 ? t("articles.viewsOne") : t("articles.viewsOther")}
          </p>
          <p className="">{dateFormatter.format(article.publishedAt)}</p>
          <p className="font-bold">{article.author}</p>
        </div>
      </div>

      {article.coverImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.coverImageUrl} alt="" className="h-auto w-full rounded-xl" />
      )}

      <ArticleMarkdown content={article.content} className="text-black/80" />

      <ArticleComments
        articleId={article.id}
        initialComments={comments}
        viewer={viewer ? { id: viewer.id, hasUsername: Boolean(viewer.username) } : null}
      />
    </main>
  )
}
