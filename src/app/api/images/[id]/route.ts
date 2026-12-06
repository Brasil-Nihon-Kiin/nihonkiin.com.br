import { eq } from "drizzle-orm"

import { db, imagesTable } from "@db"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [image] = await db.select().from(imagesTable).where(eq(imagesTable.id, id)).limit(1)
  if (!image) return new Response("Not found", { status: 404 })

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      // Ids are random and the bytes never change, so cache forever.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
