import { desc, eq, isNotNull, and } from "drizzle-orm"

import { getT } from "@i18n/server"
import { articlesTable, db } from "@db"
import { OG_CONTENT_TYPE, OG_HOME_IMAGE, OG_SIZE, localImageDataUri, renderOg } from "@server/og"

export const alt = "Brasil Nihon Kiin"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

// The photo of the newest published article that has a usable cover.
export default async function Image() {
  const { t } = await getT()
  const covers = await db
    .select({ url: articlesTable.coverImageUrl })
    .from(articlesTable)
    .where(and(eq(articlesTable.draft, false), isNotNull(articlesTable.coverImageUrl)))
    .orderBy(desc(articlesTable.publishedAt))
    .limit(5)

  let image: string = OG_HOME_IMAGE
  for (const { url } of covers) {
    if (await localImageDataUri(url)) {
      image = url as string
      break
    }
  }
  return renderOg({ title: t("articles.title"), image })
}
