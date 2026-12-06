import sharp from "sharp"

// Server only (sharp is native): import from "@utils/avatar", not the barrel.

export const AVATAR_MAX_BYTES = 200 * 1024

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
        const data = await sharp(input)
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
