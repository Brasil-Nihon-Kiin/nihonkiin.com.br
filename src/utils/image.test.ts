import { describe, expect, it } from "vitest"

import { MAX_IMAGE_BYTES, sniffImageType } from "./image"

const bytes = (...values: number[]) => Uint8Array.from(values)

describe("sniffImageType", () => {
  it("recognises PNG, JPEG, GIF and WebP by their first bytes", () => {
    expect(sniffImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0))).toBe("image/png")
    expect(sniffImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0))).toBe("image/jpeg")
    expect(sniffImageType(bytes(0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0))).toBe("image/gif")
    expect(
      sniffImageType(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50)),
    ).toBe("image/webp")
  })

  it("rejects everything else, including SVG and HTML", () => {
    expect(sniffImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull()
    expect(sniffImageType(new TextEncoder().encode("<html><script>alert(1)</script>"))).toBeNull()
    expect(sniffImageType(bytes())).toBeNull()
  })

  it("does not trust the file name or declared type, only the bytes", () => {
    // A RIFF container that is not WebP (e.g. WAV).
    expect(
      sniffImageType(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45)),
    ).toBeNull()
  })
})

describe("MAX_IMAGE_BYTES", () => {
  it("stays under Vercel's 4.5 MB request limit", () => {
    expect(MAX_IMAGE_BYTES).toBeLessThan(4.5 * 1024 * 1024)
  })
})
