import { OG_CONTENT_TYPE, OG_HOME_IMAGE, OG_SIZE, renderOg } from "@server/og"

export const alt = "Brasil Nihon Kiin"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

// Home page, and the fallback for every page without a card of its own.
export default async function Image() {
  return renderOg({ title: "Brasil Nihon Kiin", image: OG_HOME_IMAGE })
}
