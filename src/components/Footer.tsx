import { faFacebook, faGithub, faInstagram } from "@fortawesome/free-brands-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

const SOCIAL_LINKS = [
  {
    href: "https://www.facebook.com/BrasilNihonKiin",
    label: "Facebook",
    icon: faFacebook,
  },
  {
    href: "https://www.instagram.com/nihon_kiin/",
    label: "Instagram",
    icon: faInstagram,
  },
  {
    href: "https://github.com/Brasil-Nihon-Kiin/nihonkiin.com.br",
    label: "GitHub",
    icon: faGithub,
  },
]

export function Footer() {
  return (
    <footer className="border-t border-black/10 px-4 py-4 sm:px-6 lg:px-8 mx-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 text-center">
        {/* <p className="text-base font-bold text-gray-500">Brasil Nihon Kiin</p> */}
        <div className="flex items-center gap-2">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="flex h-9 w-9 items-center justify-center rounded-full text-black/60 transition-colors hover:bg-black/5 hover:text-black"
            >
              <FontAwesomeIcon icon={link.icon} className="h-5.5 w-5.5" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
