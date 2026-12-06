import sharp from "sharp"
import { describe, expect, it } from "vitest"

import { AVATAR_MAX_BYTES, AVATAR_THUMB_SIZE, avatarThumb, compressAvatar } from "./avatar"

// Noise doesn't compress, so it is the worst case for the size limit.
async function noisePhoto(size: number, format: "png" | "jpeg") {
  const raw = Buffer.alloc(size * size * 3)
  for (let i = 0; i < raw.length; i++) raw[i] = (i * 2654435761) >>> 24
  return sharp(raw, { raw: { width: size, height: size, channels: 3 } })
    .toFormat(format)
    .toBuffer()
}

describe("compressAvatar", () => {
  it("shrinks a big photo under the limit", async () => {
    const input = await noisePhoto(2000, "png")
    expect(input.length).toBeGreaterThan(AVATAR_MAX_BYTES)

    const out = await compressAvatar(input)
    expect(out).not.toBeNull()
    expect(out!.data.length).toBeLessThanOrEqual(AVATAR_MAX_BYTES)
    expect(out!.contentType).toBe("image/webp")
  })

  it("makes it square and no bigger than 512px", async () => {
    const wide = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "#369" } })
      .jpeg()
      .toBuffer()
    const out = await compressAvatar(wide)
    const meta = await sharp(out!.data).metadata()
    expect(meta.width).toBe(meta.height)
    expect(meta.width).toBeLessThanOrEqual(512)
  })

  it("refuses images with an absurd pixel count (decompression bombs)", async () => {
    // Small enough to pass the 4 MB upload limit, but 100 megapixels decoded.
    const bomb = await sharp({ create: { width: 10000, height: 10000, channels: 3, background: "#fff" } })
      .png({ compressionLevel: 9 })
      .toBuffer()
    expect(bomb.length).toBeLessThan(4 * 1024 * 1024)
    expect(await compressAvatar(bomb)).toBeNull()
    expect(await avatarThumb(bomb)).toBeNull()
  })

  it("rejects what is not an image", async () => {
    expect(await compressAvatar(Buffer.from("hello world"))).toBeNull()
  })
})

describe("avatarThumb", () => {
  it("makes a small square copy for table rows", async () => {
    const big = await noisePhoto(1200, "png")
    const out = await avatarThumb(big)
    const meta = await sharp(out!.data).metadata()
    expect(meta.width).toBe(AVATAR_THUMB_SIZE)
    expect(meta.height).toBe(AVATAR_THUMB_SIZE)
    expect(out!.contentType).toBe("image/webp")
    expect(out!.data.length).toBeLessThan(20 * 1024)
  })

  it("returns null for non-images", async () => {
    expect(await avatarThumb(Buffer.from("nope"))).toBeNull()
  })
})
