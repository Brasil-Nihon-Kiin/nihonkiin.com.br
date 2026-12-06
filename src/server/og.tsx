import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { eq } from "drizzle-orm"
import { ImageResponse } from "next/og"

import { db, imagesTable } from "@db"

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/png"

const BACKGROUND = "#bcae8d" // the tan of the original logo artwork

async function publicFileAsDataUri(path: string, mime: string): Promise<string> {
  const bytes = await readFile(join(process.cwd(), "public", path))
  return `data:${mime};base64,${bytes.toString("base64")}`
}

// Images from the site itself, as data URIs, so the renderer never fetches
// an arbitrary URL. Satori can't draw WebP, so those are skipped.
export async function localImageDataUri(url: string | null | undefined): Promise<string | null> {
  if (!url) return null
  try {
    if (url.startsWith("/api/images/")) {
      const [image] = await db
        .select()
        .from(imagesTable)
        .where(eq(imagesTable.id, url.slice("/api/images/".length)))
      if (!image || image.contentType === "image/webp") return null
      return `data:${image.contentType};base64,${Buffer.from(image.data).toString("base64")}`
    }
    if (url.startsWith("/") && /\.(jpe?g|png)$/i.test(url)) {
      return await publicFileAsDataUri(url, url.toLowerCase().endsWith("png") ? "image/png" : "image/jpeg")
    }
  } catch {
    // fall through: the card still works without a photo
  }
  return null
}

export const OG_HOME_IMAGE = "/og/home.jpg"
export const OG_ABOUT_IMAGE = "/foto-historica-brasil-nihon-kiin-small.jpg"

// The 1200x630 card used for link previews: the logo, the page title and,
// when there is one, the page's photo.
export async function renderOg({ title, image }: { title: string; image?: string | null }) {
  const [logo, photo] = await Promise.all([
    publicFileAsDataUri("logo.svg", "image/svg+xml"),
    localImageDataUri(image),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: 56,
          background: BACKGROUND,
          color: "#000",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={392} height={500} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 32 }}>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt=""
              width={600}
              height={330}
              style={{ objectFit: "cover", objectPosition: "50% 62%", borderRadius: 24 }}
            />
          )}
          <div
            style={{
              display: "flex",
              fontSize: photo ? 46 : 72,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            {title.length > 90 ? `${title.slice(0, 87)}…` : title}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
