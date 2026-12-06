// Generates the Brasil Nihon Kiin logo as an SVG with every letter converted
// to a path, so it looks the same on any device without the fonts installed.
//
//   node scripts/logo/generate-logo.mjs [options]
//
//   --out <file>            output (default: public/logo.svg)
//   --gothic-font <file>    Century Gothic (GOTHIC.TTF), for "Brasil Nihon Kiin".
//                           Without it the script looks in the usual places and
//                           falls back to TeX Gyre Adventor, a free clone of the
//                           ITC Avant Garde Gothic that Century Gothic imitates.
//   --cjk-font <file>       font for 日本棋院 (TTF/OTF/WOFF). Default: Noto Sans JP
//                           Light from @fontsource/noto-sans-jp.
//   --background <color>    background color (default #bcae8d); "none" for transparent
//   --fill <color>          ink color (default #000)
//
// Why not Arimo for 日本棋院: Arimo has no CJK glyphs, so any browser or editor
// shows those four characters in a fallback font anyway. Pass a CJK font with
// --cjk-font to choose it explicitly.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import opentype from "opentype.js"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")

function parseArgs(argv) {
  const options = {}
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, "")
    if (!key || argv[i + 1] === undefined) throw new Error(`Bad arguments near "${argv[i]}"`)
    options[key] = argv[i + 1]
  }
  return options
}

function loadFont(file) {
  const buffer = readFileSync(file)
  return opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength))
}

function findGothic(explicit) {
  const candidates = [
    explicit,
    process.env.CENTURY_GOTHIC_FONT,
    "/Library/Fonts/GOTHIC.TTF",
    "/Library/Fonts/Microsoft/GOTHIC.TTF",
    join(process.env.HOME ?? "", "Library/Fonts/GOTHIC.TTF"),
    "/Applications/Microsoft Word.app/Contents/Resources/DFonts/GOTHIC.TTF",
    "C:\\Windows\\Fonts\\GOTHIC.TTF",
  ].filter(Boolean)

  const found = candidates.find((file) => existsSync(file))
  if (found) return { file: found, isCenturyGothic: true }

  console.warn(
    "Century Gothic not found; using TeX Gyre Adventor instead.\n" +
      "Pass --gothic-font /path/to/GOTHIC.TTF to use the real font.",
  )
  return { file: join(root, "scripts/logo/fonts/texgyreadventor-regular.otf"), isCenturyGothic: false }
}

// @fontsource splits Noto Sans JP into many unicode-range files; use the first
// one that has every glyph we need.
function findCjkFont(explicit, text) {
  if (explicit) return loadFont(explicit)

  const dir = join(root, "node_modules/@fontsource/noto-sans-jp/files")
  const files = readdirSync(dir).filter((name) => name.endsWith("-300-normal.woff"))
  for (const name of files) {
    const font = loadFont(join(dir, name))
    if ([...text].every((char) => font.charToGlyphIndex(char) > 0)) return font
  }
  throw new Error("No CJK font with all of " + text + "; pass --cjk-font.")
}

const options = parseArgs(process.argv.slice(2))
const background = options.background ?? "#bcae8d"
const fill = options.fill ?? "#000"
const out = resolve(root, options.out ?? "public/logo.svg")

const CJK_TEXT = "日本棋院"
const gothicInfo = findGothic(options["gothic-font"])
const gothic = loadFont(gothicInfo.file)
const cjk = findCjkFont(options["cjk-font"], CJK_TEXT)

// Layout, in SVG units (the canvas is 466 x 454).
const WIDTH = 466
const HEIGHT = 454
const LEFT = 104 // where the ink of every line starts
const CAP_HEIGHT = 47
const TRACKING = 0.075 // extra space between letters, in em
const BASELINES = { BRASIL: 135, NIHON: 218, KIIN: 302 }
const CJK_BASELINE = 378
const CJK_SIZE = 54

// Size the Latin text so capital letters are CAP_HEIGHT tall.
const capRatio = gothic.tables.os2?.sCapHeight
  ? gothic.tables.os2.sCapHeight / gothic.unitsPerEm
  : Math.abs(gothic.charToGlyph("H").getBoundingBox().y2) / gothic.unitsPerEm
const gothicSize = CAP_HEIGHT / capRatio

const parts = []

function addWord(word, baseline) {
  let x = 0
  const glyphs = []
  for (const char of word) {
    glyphs.push({ char, x })
    x += gothic.getAdvanceWidth(char, gothicSize) + TRACKING * gothicSize
  }
  // Shift so the ink of the first letter touches LEFT, not its side bearing.
  const firstBox = gothic.charToGlyph(word[0]).getPath(0, 0, gothicSize).getBoundingBox()
  const shift = LEFT - firstBox.x1

  for (const { char, x: gx } of glyphs) {
    const penX = shift + gx
    if (word === "NIHON" && char === "O") {
      // The "O" is a stone: a solid circle, a touch taller than the letters.
      const advance = gothic.getAdvanceWidth(char, gothicSize)
      const radius = CAP_HEIGHT / 2 + 1
      const cx = penX + advance / 2
      const cy = baseline - CAP_HEIGHT / 2
      parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}"/>`)
    } else {
      const path = gothic.charToGlyph(char).getPath(penX, baseline, gothicSize)
      parts.push(`<path d="${path.toPathData(2)}"/>`)
    }
  }
}

for (const [word, baseline] of Object.entries(BASELINES)) addWord(word, baseline)

// 日本棋院: full-width characters, no tracking.
const scale = CJK_SIZE
let cjkX = LEFT - 2
for (const char of CJK_TEXT) {
  const path = cjk.charToGlyph(char).getPath(cjkX, CJK_BASELINE, scale)
  parts.push(`<path d="${path.toPathData(2)}"/>`)
  cjkX += cjk.getAdvanceWidth(char, scale)
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-labelledby="logo-title">
<title id="logo-title">Brasil Nihon Kiin 日本棋院</title>
${background === "none" ? "" : `<rect width="${WIDTH}" height="${HEIGHT}" fill="${background}"/>\n`}<g fill="${fill}">
${parts.join("\n")}
</g>
</svg>
`

writeFileSync(out, svg)
console.log(`Wrote ${out} (${(svg.length / 1024).toFixed(1)} KB, ${gothicInfo.isCenturyGothic ? "Century Gothic" : "TeX Gyre Adventor stand-in"})`)
