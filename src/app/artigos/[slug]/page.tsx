import { eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { articlesTable, db } from "@db"

import { getT } from "@i18n/server"
import { getContentEditor } from "@actions/content/auth"
import type { Metadata } from "next"

import { toggle_article_draft } from "@actions"
import { pageMetadata } from "@server/metadata"
import { describeArticle } from "@utils"
import { getArticleComments } from "@actions/comments/get_article_comments"
import { getCurrentUser } from "@server/auth/session"
import { ArticleComments, ArticleMarkdown, ArticleViewTracker } from "@components"
import Link from "next/link"

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const [article] = await db.select().from(articlesTable).where(eq(articlesTable.slug, slug))
  // Drafts and unknown articles get no title or description of their own.
  if (!article || article.draft) return {}

  return {
    ...pageMetadata(article.title, describeArticle(article.excerpt, article.content)),
    openGraph: {
      title: article.title,
      description: describeArticle(article.excerpt, article.content),
      type: "article",
      publishedTime: article.publishedAt.toISOString(),
      authors: [article.author],
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params

  const [article] = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.slug, slug))

  if (!article) notFound()

  const editor = await getContentEditor()
  // A draft doesn't exist for anyone but admins.
  if (article.draft && !editor) notFound()
  const viewer = await getCurrentUser()
  const comments = await getArticleComments(article.id, viewer?.id)
  const { t, intlLocale } = await getT()
  const dateFormatter = new Intl.DateTimeFormat(intlLocale, { dateStyle: "long" })
  const viewsFormatter = new Intl.NumberFormat(intlLocale)

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ArticleViewTracker slug={article.slug} />

      {editor && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {article.draft && (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
              Rascunho: só administradores veem este artigo
            </span>
          )}
          <Link
            href={`/artigos/${article.slug}/editar`}
            className="font-medium text-black/70 underline hover:text-black"
          >
            Editar artigo
          </Link>
          <form action={toggle_article_draft}>
            <input type="hidden" name="id" value={article.id} />
            <button
              type="submit"
              className="cursor-pointer rounded-lg border border-black/15 bg-white px-3 py-1 font-medium text-black transition hover:bg-black/5"
            >
              {article.draft ? "Publicar" : "Passar para rascunho"}
            </button>
          </form>
        </div>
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
