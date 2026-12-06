import { getT } from "@i18n/server"
import { cardClasses } from "@styles"

import type { MessageKey } from "@i18n/messages"

const TEAM: { name: string; role: MessageKey }[] = [
  { name: "Felipe Herman van Riemsdijk", role: "team.president" },
  { name: "Philippe Fanaro", role: "team.developer" },
  { name: "Helcio Pacheco", role: "team.developer" },
]

// The people behind the Brasil Nihon Kiin and this site, on the About page.
export async function TeamSection() {
  const { t } = await getT()

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold tracking-tight text-black">{t("team.title")}</h2>
      <ul className={`divide-y divide-black/10 ${cardClasses}`}>
        {TEAM.map((person) => (
          <li key={person.name} className="flex flex-col px-5 py-3">
            <span className="font-semibold text-black">{person.name}</span>
            <span className="text-sm text-black/60">{t(person.role)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
