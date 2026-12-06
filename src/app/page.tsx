import { and, asc, desc, eq, gte } from "drizzle-orm"
import Image from "next/image"
import Link from "next/link"

import { articlesTable, db, eventsTable, productsTable } from "@db"

import { getT } from "@i18n/server"
import { ProductCard } from "@components"
import { STORE_VISIBLE } from "../config"
import { cardClasses, secondaryButtonClasses } from "@styles"

export default async function LandingPage() {
  const { t, intlLocale } = await getT()
  const eventDateFormatter = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "long",
    timeStyle: "short",
  })
  const articleDateFormatter = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "long",
  })

  const featuredProducts = STORE_VISIBLE
    ? await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.active, true))
        .limit(4)
    : []

  const upcomingEventRows = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      location: eventsTable.location,
      startsAt: eventsTable.startsAt,
      articleSlug: articlesTable.slug,
    })
    .from(eventsTable)
    .leftJoin(
      articlesTable,
      and(eq(eventsTable.articleId, articlesTable.id), eq(articlesTable.draft, false)),
    )
    .where(gte(eventsTable.startsAt, new Date()))
    .orderBy(asc(eventsTable.startsAt))
    .limit(3)

  const latestArticles = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.draft, false))
    .orderBy(desc(articlesTable.publishedAt))
    .limit(3)

  return (
    <main className="flex flex-col gap-16">
      <section className="flex flex-col items-center gap-8 md:flex-row md:gap-12">
        <div className="flex flex-1 flex-col gap-4">
          <p className="text-sm font-medium tracking-widest text-black/50 uppercase">
            {t("home.tagline")}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
            Brasil Nihon Kiin
          </h1>
          <p className="text-black/70">{t("home.about1")}</p>
          <p className="text-black/70">{t("home.about2")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/sobre" className={secondaryButtonClasses}>
              {t("home.learnMore")}
            </Link>
          </div>
        </div>
        <div className="relative aspect-496/650 w-65 shrink-0 overflow-hidden rounded-xl bg-neutral-100 md:w-65">
          <Image
            src="/bnhk_1.webp"
            alt={t("home.imageAlt")}
            fill
            sizes="12rem"
            className="object-cover object-top"
            priority
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div className="ml-2">
            <Link href="/calendario">
              <h2 className="text-2xl font-bold tracking-tight text-black">
                {t("calendar.title")}
              </h2>
            </Link>
            <p className="text-sm text-black/55">
              {t("home.calendarSubtitle")}
            </p>
          </div>
        </div>
        {upcomingEventRows.length === 0 ? (
          <p className="text-black/60">{t("home.noEvents")}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {upcomingEventRows.map((event) => {
              const content = (
                <>
                  <p className="text-xs text-black/50">
                    {eventDateFormatter.format(event.startsAt)}
                  </p>
                  <p className="line-clamp-3 font-medium text-black">
                    {event.title}
                  </p>
                  {event.location && (
                    <p className="line-clamp-2 text-sm text-black/60">
                      {event.location}
                    </p>
                  )}
                </>
              )
              const cardClassName = `flex h-full w-full flex-col gap-1 p-4 ${cardClasses}`
              return (
                <li key={event.id}>
                  {event.articleSlug ? (
                    <Link
                      href={`/artigos/${event.articleSlug}`}
                      className={`${cardClassName} transition hover:cursor-pointer`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={cardClassName}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div className="ml-2">
            <Link href="/artigos">
              <h2 className="text-2xl font-bold tracking-tight text-black">
                {t("articles.title")}
              </h2>
            </Link>
            <p className="text-sm text-black/55">
              {t("home.articlesSubtitle")}
            </p>
          </div>
        </div>
        {latestArticles.length === 0 ? (
          <p className="text-black/60">{t("articles.none")}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {latestArticles.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/artigos/${article.slug}`}
                  className={`flex h-full w-full flex-col gap-1 p-4 transition hover:cursor-pointer ${cardClasses}`}
                >
                  <p className="text-xs text-black/50">
                    {articleDateFormatter.format(article.publishedAt)}
                  </p>
                  <p className="line-clamp-3 font-medium text-black">
                    {article.title}
                  </p>
                  <p className="line-clamp-3 text-sm text-black/60">
                    {article.excerpt}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {STORE_VISIBLE && (
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <div className="ml-2">
              <Link href="/produtos">
                <h2 className="text-2xl font-bold tracking-tight text-black">
                  Produtos
                </h2>
              </Link>
              <p className="text-sm text-black/55">
                Kits de Go para todos os níveis
              </p>
            </div>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,12.5rem)] justify-center gap-5">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.slug}
                id={product.id}
                slug={product.slug}
                name={product.name}
                description={product.description}
                priceCents={product.priceCents}
                imageUrl={product.imageUrl ?? "/placeholder.png"}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
