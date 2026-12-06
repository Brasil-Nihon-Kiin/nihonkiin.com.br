import { desc, eq } from "drizzle-orm"
import Link from "next/link"

import { articlesTable, db } from "@db"

import type { Metadata } from "next"

import { getT } from "@i18n/server"
import { pageMetadata } from "@server/metadata"
import { getContentEditor } from "@actions/content/auth"
import { AddButton } from "@components"
import { cardClasses } from "@styles"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT()
  return pageMetadata(t("articles.title"), t("meta.articles"))
}

export default async function ArticlesPage() {
  const editor = await getContentEditor()
  const { t, intlLocale } = await getT()
  const dateFormatter = new Intl.DateTimeFormat(intlLocale, { dateStyle: "long" })
  const viewsFormatter = new Intl.NumberFormat(intlLocale)
  // Drafts are only listed for admins.
  const articles = await db
    .select()
    .from(articlesTable)
    .where(editor ? undefined : eq(articlesTable.draft, false))
    .orderBy(desc(articlesTable.publishedAt))

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">
            {t("articles.title")}
          </h1>
          <p className="text-sm text-black/55">
            {t("articles.subtitle")}
          </p>
        </div>
        {editor && <AddButton href="/artigos/novo" label="Novo artigo" />}
      </div>

      {articles.length === 0 ? (
        <p className="text-black/60">{t("articles.none")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {articles.map((article) => (
            <li key={article.slug}>
              <Link
                href={`/artigos/${article.slug}`}
                className={`flex w-full flex-col gap-2 p-5 transition-colors hover:bg-black/5 ${cardClasses}`}
              >
                <h2 className="line-clamp-2 text-lg font-semibold text-black">
                  {article.title}
                  {article.draft && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-xs font-medium text-amber-800">
                      Rascunho
                    </span>
                  )}
                </h2>
                <div className="flex flex-col gap-0.5 text-sm text-gray-700">
                  <p className="font-semibold">
                    {viewsFormatter.format(article.views)}{" "}
                    {article.views === 1 ? t("articles.viewsOne") : t("articles.viewsOther")}
                  </p>
                  <p>{dateFormatter.format(article.publishedAt)}</p>
                  <p className="font-bold">{article.author}</p>
                </div>
                <p className="line-clamp-3 text-sm text-black/60">
                  {article.excerpt}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
