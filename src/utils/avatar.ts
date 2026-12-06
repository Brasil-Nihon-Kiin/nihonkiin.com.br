import sharp from "sharp"

// Server only (sharp is native): import from "@utils/avatar", not the barrel.

export const AVATAR_MAX_BYTES = 200 * 1024

// A small file can still decode to billions of pixels; refuse those before
// they eat the server's memory (sharp's own default is 268 MP).
const MAX_INPUT_PIXELS = 40_000_000

// Largest edge first; smaller sizes are the fallback for stubborn photos.
const SIZES = [512, 384, 256, 160]
const QUALITIES = [85, 70, 55, 40]

// Crops the photo to a square, shrinks it, and re-encodes it as WebP until it
// fits in AVATAR_MAX_BYTES. Returns null when the bytes aren't an image.
export async function compressAvatar(
  input: Buffer,
): Promise<{ data: Buffer; contentType: "image/webp" } | null> {
  try {
    for (const size of SIZES) {
      for (const quality of QUALITIES) {
        const data = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
          .rotate() // honour the camera's orientation
          .resize(size, size, { fit: "cover", withoutEnlargement: false })
          .webp({ quality })
          .toBuffer()
        if (data.length <= AVATAR_MAX_BYTES) return { data, contentType: "image/webp" }
      }
    }
    return null
  } catch {
    return null
  }
}

// Twice the size it is shown at in tables (24 px), so it stays sharp on
// high-density screens.
export const AVATAR_THUMB_SIZE = 64

// A tiny square copy of the picture, for lists and tables.
export async function avatarThumb(
  input: Buffer,
): Promise<{ data: Buffer; contentType: "image/webp" } | null> {
  try {
    const data = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize(AVATAR_THUMB_SIZE, AVATAR_THUMB_SIZE, { fit: "cover" })
      .webp({ quality: 75 })
      .toBuffer()
    return { data, contentType: "image/webp" }
  } catch {
    return null
  }
}
