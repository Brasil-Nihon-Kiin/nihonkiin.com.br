import "dotenv/config"

import { inArray } from "drizzle-orm"

import { db } from "./exports"
import { demoArticles, demoEvents, demoProducts } from "./seed-data"
import { articlesTable, eventsTable, productsTable } from "./schema"

async function main() {
  await db.insert(productsTable).values(demoProducts).onConflictDoNothing()

  await db.insert(articlesTable).values(demoArticles).onConflictDoNothing()

  const articles = await db
    .select({ id: articlesTable.id, slug: articlesTable.slug })
    .from(articlesTable)
    .where(
      inArray(
        articlesTable.slug,
        demoArticles.map((article) => article.slug),
      ),
    )
  const articleIdBySlug = new Map(articles.map((a) => [a.slug, a.id]))

  const eventsToInsert = demoEvents.map(({ articleSlug, ...event }) => ({
    ...event,
    articleId: articleSlug ? (articleIdBySlug.get(articleSlug) ?? null) : null,
  }))

  await db.insert(eventsTable).values(eventsToInsert).onConflictDoNothing()

  console.log(
    `Seeded ${demoProducts.length} product(s), ${demoArticles.length} article(s), ${demoEvents.length} event(s)`,
  )
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
