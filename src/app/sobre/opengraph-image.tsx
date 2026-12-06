import { getT } from "@i18n/server"
import { OG_ABOUT_IMAGE, OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@server/og"

export const alt = "Brasil Nihon Kiin"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image() {
  const { t } = await getT()
  return renderOg({ title: t("nav.about"), image: OG_ABOUT_IMAGE })
}
