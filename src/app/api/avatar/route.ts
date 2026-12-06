import { eq, inArray } from "drizzle-orm"
import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

import { db, imagesTable, usersTable } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { avatarThumb, compressAvatar } from "@utils/avatar"
import { MAX_IMAGE_BYTES, sniffImageType } from "@utils"

async function deleteImages(ids: (string | null)[]) {
  const present = ids.filter((id): id is string => Boolean(id))
  if (present.length > 0) await db.delete(imagesTable).where(inArray(imagesTable.id, present))
}

// Any signed-in user can set their own picture. Big photos are cropped to a
// square and re-encoded to fit in 200 KB.
export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 })

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return NextResponse.json({ error: "no_file" }, { status: 400 })
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "bad_size" }, { status: 413 })
  }

  const input = Buffer.from(await file.arrayBuffer())
  if (!sniffImageType(input)) return NextResponse.json({ error: "bad_type" }, { status: 415 })

  const [avatar, thumb] = await Promise.all([compressAvatar(input), avatarThumb(input)])
  if (!avatar || !thumb) return NextResponse.json({ error: "bad_type" }, { status: 415 })

  const [image] = await db
    .insert(imagesTable)
    .values({ contentType: avatar.contentType, data: avatar.data, uploadedBy: user.id })
    .returning({ id: imagesTable.id })
  const [small] = await db
    .insert(imagesTable)
    .values({ contentType: thumb.contentType, data: thumb.data, uploadedBy: user.id })
    .returning({ id: imagesTable.id })
  await db
    .update(usersTable)
    .set({ avatarId: image.id, avatarThumbId: small.id })
    .where(eq(usersTable.id, user.id))
  // The old pictures are no longer referenced.
  await deleteImages([user.avatarId, user.avatarThumbId])

  revalidatePath("/", "layout")
  return NextResponse.json({ url: `/api/images/${image.id}` })
}

export async function DELETE() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 })

  await db
    .update(usersTable)
    .set({ avatarId: null, avatarThumbId: null })
    .where(eq(usersTable.id, user.id))
  await deleteImages([user.avatarId, user.avatarThumbId])

  revalidatePath("/", "layout")
  return NextResponse.json({ ok: true })
}
