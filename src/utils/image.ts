// Uploaded images are checked by their bytes, never by the file name or the
// type the browser claims. SVG is excluded on purpose: it can carry scripts.

// Vercel functions reject request bodies over 4.5 MB.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024

export type ImageType = "image/png" | "image/jpeg" | "image/gif" | "image/webp"

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, index) => bytes[offset + index] === value)
}

export function sniffImageType(bytes: Uint8Array): ImageType | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png"
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg"
  if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38])) return "image/gif"
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) {
    return "image/webp"
  }
  return null
}
