import type { Metadata } from "next"

// Title and description for the tab, search results and link previews. The
// preview image comes from the segment's opengraph-image file.
export function pageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  }
}
