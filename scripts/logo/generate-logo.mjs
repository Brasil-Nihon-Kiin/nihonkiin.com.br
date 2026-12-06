// Generates the Brasil Nihon Kiin logo as SVG, with every letter converted to a
// path so it looks the same anywhere, with no fonts installed.
//
//   node scripts/logo/generate-logo.mjs [options]     (or: npm run logo)
//
// Writes three files:
//   public/logo.svg     transparent, black ink: navbar (inverted in dark mode),
//                       Open Graph images
//   public/logo-short.svg  BNHKO on one line (the navbar)
//   src/app/icon.svg    BNHKO on a square canvas, but white ink when the browser is dark: favicon
//
// Options:
//   --latin-font <file>   font for "Brasil Nihon Kiin": Futura (a .ttc is fine,
//                         the Medium face is picked). Default: Futura from macOS,
//                         else $FUTURA_FONT, else Jost (a free Futura-style font
//                         from @fontsource/jost).
//   --cjk-font <file>     font for 日本棋院. Default: Noto Sans JP (@fontsource).
//   --cjk-weight <n>      Noto Sans JP weight (default 400).
//   --padding <n>         space around the artwork, in SVG units (default 6).
//   --fill <color>        ink color of logo.svg (default #000).
//
// Why not Arimo for 日本棋院: Arimo has no CJK glyphs.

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

function toArrayBuffer(buffer) {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
}

// opentype.js reads one font per file, but a .ttc holds several. Every table
// offset inside a .ttc is absolute, so face N can be turned into a standalone
// font by copying its table directory over the start of the file.
function extractTtcFace(buffer, index) {
  const faces = buffer.readUInt32BE(8)
  if (index >= faces) throw new Error(`.ttc has only ${faces} faces`)
  const directory = buffer.readUInt32BE(12 + index * 4)
  const tables = buffer.readUInt16BE(directory + 4)
  const copy = Buffer.from(buffer)
  buffer.copy(copy, 0, directory, directory + 12 + tables * 16)
  return { copy, faces }
}

function loadFont(file, preferName) {
  const buffer = readFileSync(file)
  if (buffer.toString("latin1", 0, 4) !== "ttcf") return opentype.parse(toArrayBuffer(buffer))

  const { faces } = extractTtcFace(buffer, 0)
  for (let index = 0; index < faces; index++) {
    const font = opentype.parse(toArrayBuffer(extractTtcFace(buffer, index).copy))
    const name = font.names.windows?.fullName?.en ?? font.names.macintosh?.fullName?.en ?? ""
    if (name.includes(preferName) && !/Italic|Condensed/.test(name)) return font
  }
  throw new Error(`No "${preferName}" face in ${file}`)
}

// @fontsource splits CJK fonts into many unicode-range files; use the first
// one that has every glyph we need.
function loadFontsource(pkg, weight, text) {
  const dir = join(root, "node_modules/@fontsource", pkg, "files")
  for (const name of readdirSync(dir).filter((file) => file.endsWith(`-${weight}-normal.woff`))) {
    const font = opentype.parse(toArrayBuffer(readFileSync(join(dir, name))))
    if ([...text].every((char) => font.charToGlyphIndex(char) > 0)) return { font, name }
  }
  throw new Error(`No ${pkg} file has all of: ${text}`)
}

const options = parseArgs(process.argv.slice(2))
const fill = options.fill ?? "#000"
const padding = Number(options.padding ?? 6)
const cjkWeight = options["cjk-weight"] ?? "400"

const LATIN_TEXT = "BRASILNIHOKN"
const CJK_TEXT = "日本棋院"

let latin
let latinName
const explicit = options["latin-font"] ?? options["gothic-font"] ?? process.env.FUTURA_FONT
const futuraPaths = [explicit, "/System/Library/Fonts/Supplemental/Futura.ttc"].filter(Boolean)
const futura = futuraPaths.find((file) => existsSync(file))
if (futura) {
  latin = loadFont(futura, "Medium")
  latinName = "Futura"
} else {
  console.warn("Futura not found; using Jost, a free Futura-style font. Pass --latin-font to use Futura.")
  latin = loadFontsource("jost", "400", LATIN_TEXT).font
  latinName = "Jost (stand-in for Futura)"
}
const cjk = options["cjk-font"]
  ? loadFont(options["cjk-font"], "")
  : loadFontsource("noto-sans-jp", cjkWeight, CJK_TEXT).font

// Layout, in SVG units; the canvas is cropped to the artwork at the end.
const LEFT = 104 // where the ink of every line starts
const CAP_HEIGHT = 47
const TRACKING = 0.075 // extra space between letters, in em
const BASELINES = { BRASIL: 135, NIHON: 218, KIIN: 302 }
const CJK_BASELINE = 378
const CJK_SIZE = 54

const capRatio = latin.tables.os2?.sCapHeight
  ? latin.tables.os2.sCapHeight / latin.unitsPerEm
  : Math.abs(latin.charToGlyph("H").getBoundingBox().y2) / latin.unitsPerEm
const latinSize = CAP_HEIGHT / capRatio

const parts = []
const box = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }
function grow(x1, y1, x2, y2) {
  box.x1 = Math.min(box.x1, x1)
  box.y1 = Math.min(box.y1, y1)
  box.x2 = Math.max(box.x2, x2)
  box.y2 = Math.max(box.y2, y2)
}
function addPath(path) {
  const b = path.getBoundingBox()
  grow(b.x1, b.y1, b.x2, b.y2)
  parts.push(`<path d="${path.toPathData(2)}"/>`)
}

function addWord(word, baseline) {
  let x = 0
  const glyphs = []
  for (const char of word) {
    glyphs.push({ char, x })
    x += latin.getAdvanceWidth(char, latinSize) + TRACKING * latinSize
  }
  // Shift so the ink of the first letter touches LEFT, not its side bearing.
  const shift = LEFT - latin.charToGlyph(word[0]).getPath(0, 0, latinSize).getBoundingBox().x1

  for (const { char, x: gx } of glyphs) {
    const penX = shift + gx
    if (word === "NIHON" && char === "O") {
      // The "O" is a stone: a solid circle, a touch taller than the letters.
      const radius = CAP_HEIGHT / 2 + 1
      const cx = penX + latin.getAdvanceWidth(char, latinSize) / 2
      const cy = baseline - CAP_HEIGHT / 2
      grow(cx - radius, cy - radius, cx + radius, cy + radius)
      parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}"/>`)
    } else {
      addPath(latin.charToGlyph(char).getPath(penX, baseline, latinSize))
    }
  }
}
for (const [word, baseline] of Object.entries(BASELINES)) addWord(word, baseline)

// 日本棋院: full-width characters, no tracking.
// Start so the ink of 日 (not its side bearing) touches LEFT, like the Latin lines.
let cjkX = LEFT - cjk.charToGlyph(CJK_TEXT[0]).getPath(0, 0, CJK_SIZE).getBoundingBox().x1
for (const char of CJK_TEXT) {
  addPath(cjk.charToGlyph(char).getPath(cjkX, CJK_BASELINE, CJK_SIZE))
  cjkX += cjk.getAdvanceWidth(char, CJK_SIZE)
}

// Crop to the artwork plus a small padding; the background is transparent.
const vx = box.x1 - padding
const vy = box.y1 - padding
const vw = box.x2 - box.x1 + padding * 2
const vh = box.y2 - box.y1 + padding * 2
const round = (n) => Number(n.toFixed(2))

function svg(style) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round(vx)} ${round(vy)} ${round(vw)} ${round(vh)}" width="${round(vw)}" height="${round(vh)}" role="img" aria-labelledby="logo-title">
<title id="logo-title">Brasil Nihon Kiin 日本棋院</title>
${style}<g class="ink" fill="${fill}">
${parts.join("\n")}
</g>
</svg>
`
}

// The favicon sits on the browser's own background, so it turns white in a
// dark browser.
const iconStyle = `<style>@media (prefers-color-scheme: dark) { .ink { fill: #fff } }</style>\n`

// Short logo: BNHKO on one line, the "O" a stone. Same style, own bounding box.
function shortSvg({ square = false, style = "" } = {}) {
  const size = latinSize
  const tracking = TRACKING * size
  const radius = CAP_HEIGHT / 2 + 1
  const baseline = 0
  const out = []
  const b = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }
  const include = (x1, y1, x2, y2) => {
    b.x1 = Math.min(b.x1, x1)
    b.y1 = Math.min(b.y1, y1)
    b.x2 = Math.max(b.x2, x2)
    b.y2 = Math.max(b.y2, y2)
  }
  let x = 0
  let first = true
  for (const char of "BNHKO") {
    const advance = latin.getAdvanceWidth(char, size)
    if (first) {
      x -= latin.charToGlyph(char).getPath(0, 0, size).getBoundingBox().x1
      first = false
    }
    if (char === "O") {
      const cx = x + advance / 2
      const cy = baseline - CAP_HEIGHT / 2
      include(cx - radius, cy - radius, cx + radius, cy + radius)
      out.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}"/>`)
    } else {
      const path = latin.charToGlyph(char).getPath(x, baseline, size)
      const pb = path.getBoundingBox()
      include(pb.x1, pb.y1, pb.x2, pb.y2)
      out.push(`<path d="${path.toPathData(2)}"/>`)
    }
    x += advance + tracking
  }
  let w = b.x2 - b.x1 + padding * 2
  let h = b.y2 - b.y1 + padding * 2
  let vx0 = b.x1 - padding
  let vy0 = b.y1 - padding
  if (square) {
    // Favicons are square: center the wide wordmark on a square canvas.
    vy0 -= (w - h) / 2
    h = w
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round(vx0)} ${round(vy0)} ${round(w)} ${round(h)}" width="${round(w)}" height="${round(h)}" role="img" aria-labelledby="logo-title">
<title id="logo-title">BNHKO</title>
${style}<g class="ink" fill="${fill}">
${out.join("\n")}
</g>
</svg>
`
}

const logoFile = resolve(root, "public/logo.svg")
const iconFile = resolve(root, "src/app/icon.svg")
writeFileSync(logoFile, svg(""))
writeFileSync(iconFile, shortSvg({ square: true, style: iconStyle }))
writeFileSync(resolve(root, "public/logo-short.svg"), shortSvg())
console.log(`Wrote ${logoFile} and ${iconFile} (${latinName}, ${vw.toFixed(0)} x ${vh.toFixed(0)})`)
