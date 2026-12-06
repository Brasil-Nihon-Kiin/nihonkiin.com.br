"use client"

import { useEffect } from "react"

import { incrementArticleViews } from "@actions"

const VIEW_DELAY_MS = 5_000

export function useArticleView(slug: string) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      incrementArticleViews(slug)
    }, VIEW_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [slug])
}
