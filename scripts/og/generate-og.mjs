// Generates the site's main Open Graph image: a screenshot of the home page's
// hero section (without the "Saiba mais" button), on a 1200x630 canvas.
//
//   npm run og [-- --url http://localhost:3000]
//
// Needs the site running (npm run dev) and Google Chrome installed (it is
// driven with playwright-core). Writes src/app/opengraph-image.png, which
// Next.js serves as the preview for every page without a card of its own.

import { mkdtempSync, rmSync, statSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { chromium } from "playwright-core"
import sharp from "sharp"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const output = join(root, "src/app/opengraph-image.png")

const urlFlag = process.argv.indexOf("--url")
const baseUrl = urlFlag > -1 ? process.argv[urlFlag + 1] : "http://localhost:3000"

const WIDTH = 1200
const HEIGHT = 630
const PAGE_BACKGROUND = "#fafafa" // the site's light background

const browser = await chromium.launch({ channel: "chrome" })
const workDir = mkdtempSync(join(tmpdir(), "og-"))
try {
  const context = await browser.newContext({
    // Narrow enough that the hero's text and photo sit side by side, large
    // enough that the text stays readable once the card is scaled down.
    viewport: { width: 900, height: 900 },
    deviceScaleFactor: 2,
    locale: "pt-BR",
  })
  // Always the light theme, whatever the machine prefers.
  await context.addInitScript(() => localStorage.setItem("theme", "light"))
  const page = await context.newPage()
  await page.goto(baseUrl, { waitUntil: "networkidle" })

  const hero = page.locator("main > section").first()
  // The call-to-action button doesn't belong on a preview card.
  await hero.locator('a[href="/sobre"]').evaluate((link) => link.parentElement.remove())
  await page.waitForTimeout(500)

  const shot = join(workDir, "hero.png")
  await hero.screenshot({ path: shot })

  // Fit the hero on the canvas, with an even margin.
  const MARGIN = 40
  const card = await sharp(shot)
    .resize(WIDTH - 2 * MARGIN, HEIGHT - 2 * MARGIN, { fit: "inside" })
    .toBuffer()
  await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: PAGE_BACKGROUND } })
    .composite([{ input: card, gravity: "center" }])
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(output)
} finally {
  await browser.close()
  rmSync(workDir, { recursive: true, force: true })
}

console.log(`${output} (${Math.round(statSync(output).size / 1024)} KB)`)
