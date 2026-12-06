import { eq } from "drizzle-orm"

import { articlesTable, db } from "@db"
import { OG_CONTENT_TYPE, OG_HOME_IMAGE, OG_SIZE, localImageDataUri, renderOg } from "@server/og"

export const alt = "Brasil Nihon Kiin"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [article] = await db
    .select({ title: articlesTable.title, cover: articlesTable.coverImageUrl, draft: articlesTable.draft })
    .from(articlesTable)
    .where(eq(articlesTable.slug, slug))

  // Drafts must not leak through their preview card.
  if (!article || article.draft) return renderOg({ title: "Brasil Nihon Kiin", image: OG_HOME_IMAGE })

  const image = (await localImageDataUri(article.cover)) ? article.cover : OG_HOME_IMAGE
  return renderOg({ title: article.title, image })
}
