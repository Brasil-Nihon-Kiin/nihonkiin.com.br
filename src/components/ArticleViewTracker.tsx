"use client"

import { useArticleView } from "@hooks"

export type ArticleViewTrackerProps = {
  slug: string
}

export function ArticleViewTracker({ slug }: ArticleViewTrackerProps) {
  useArticleView(slug)

  return null
}
