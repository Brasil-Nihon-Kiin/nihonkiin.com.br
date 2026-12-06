import { faFacebook, faGithub, faInstagram } from "@fortawesome/free-brands-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

import { preconnect } from "react-dom"

import { getT } from "@i18n/server"
import { cardClasses } from "@styles"
import { MapEmbed } from "./MapEmbed"
import { SuggestionForm } from "./SuggestionForm"

const SOCIAL_LINKS = [
  { href: "https://www.facebook.com/BrasilNihonKiin", label: "Facebook", icon: faFacebook },
  { href: "https://www.instagram.com/nihon_kiin/", label: "Instagram", icon: faInstagram },
  { href: "https://github.com/Brasil-Nihon-Kiin/nihonkiin.com.br", label: "GitHub", icon: faGithub },
]

// Shown at the top of the About page.
export async function ContactSection() {
  const { t, locale } = await getT()
  // Open the connection to Google now, so the map starts sooner.
  preconnect("https://www.google.com")

  return (
    <section className="flex flex-col gap-4">
      <div className={`flex flex-col gap-4 p-5 ${cardClasses}`}>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">{t("contact.title")}</h1>
          <p className="text-sm text-black/55">{t("contact.subtitle")}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-black/50">{t("contact.address")}</p>
          <p className="text-black/80">
            Rua Dr. Fabrício Vampré, 116 — Vila Mariana
            <br />
            São Paulo - SP, 04014-020
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-black/50">{t("contact.phone")}</p>
          <a href="tel:+551155712847" className="text-black/80 hover:underline">
            (11) 5571-2847
          </a>
        </div>
        {/* Google's embed has no dark style, so in the dark theme the map is
            inverted (and hue-rotated back so water stays blue). */}
        <MapEmbed
          title={t("contact.mapTitle")}
          src={`https://www.google.com/maps?q=Rua+Dr.+Fabr%C3%ADcio+Vampr%C3%A9,+116,+Vila+Mariana,+S%C3%A3o+Paulo&hl=${locale}&z=16&output=embed`}
        />
      </div>

      <div className={`flex flex-col gap-3 p-5 ${cardClasses}`}>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-black">{t("contact.suggestions")}</h2>
          <p className="text-sm text-black/55">{t("contact.suggestionsText")}</p>
        </div>
        <SuggestionForm />
        <div className="flex flex-col gap-2 border-t border-black/10 pt-4">
          <p className="text-sm text-black/55">{t("contact.social")}</p>
          <div className="flex gap-5">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-black hover:underline"
              >
                <FontAwesomeIcon icon={link.icon} className="h-4 w-4" />
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
