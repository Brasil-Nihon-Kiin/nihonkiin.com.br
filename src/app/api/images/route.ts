import { NextResponse } from "next/server"

import { db, imagesTable } from "@db"
import { getContentEditor } from "@actions/content/auth"
import { MAX_IMAGE_BYTES, sniffImageType } from "@utils"

// Admin-only upload. Returns the URL to use in an article.
export async function POST(request: Request) {
  const editor = await getContentEditor()
  if (!editor) return NextResponse.json({ error: "not_authorized" }, { status: 403 })

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return NextResponse.json({ error: "no_file" }, { status: 400 })
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "bad_size" }, { status: 413 })
  }

  const data = Buffer.from(await file.arrayBuffer())
  const contentType = sniffImageType(data)
  if (!contentType) return NextResponse.json({ error: "bad_type" }, { status: 415 })

  const [image] = await db
    .insert(imagesTable)
    .values({ contentType, data, uploadedBy: editor.id })
    .returning({ id: imagesTable.id })

  return NextResponse.json({ url: `/api/images/${image.id}` })
}
