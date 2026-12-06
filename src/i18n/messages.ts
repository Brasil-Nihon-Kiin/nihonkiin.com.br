import type { Locale } from "@utils"

// Portuguese is the source of truth; the other languages must have every key
// (TypeScript enforces it).
const pt = {
  "nav.products": "Produtos",
  "nav.league": "Liga",
  "nav.standings": "Classificação",
  "nav.calendar": "Calendário",
  "nav.articles": "Artigos",
  "nav.about": "Sobre",
  "nav.contact": "Contato",

  "header.openMenu": "Abrir menu",
  "header.closeMenu": "Fechar menu",
  "header.signIn": "Entrar",
  "header.account": "Minha conta",
  "header.themeToLight": "Usar tema claro",
  "header.themeToDark": "Usar tema escuro",
  "header.language": "Idioma",

  "home.tagline": "A Casa do Go no Brasil",
  "home.about1":
    "A Brasil Nihon Kiin é a filial sul-americana do Nihon Kiin, a tradicional associação japonesa de Go 囲碁 (baduk 바둑 ou weiqi 圍棋), com sede em São Paulo. Reunimos jogadores de todos os níveis, do primeiro contato com o tabuleiro aos torneios de mais alto nível.",
  "home.about2":
    "Oferecemos aulas para iniciantes, encontros mensais para praticar e aprender, e um calendário de torneios abertos à comunidade. Todos são bem-vindo, basta trazer vontade de aprender!",
  "home.learnMore": "Saiba mais",
  "home.imageAlt": "Sede da Brasil Nihon Kiin, em São Paulo",
  "home.calendarSubtitle": "Próximos eventos e encontros",
  "home.noEvents": "Nenhum evento agendado no momento.",
  "home.articlesSubtitle": "Notícias e novidades da comunidade",

  "calendar.title": "Calendário",
  "calendar.subtitle": "Próximos eventos e encontros da Brasil Nihon Kiin",
  "calendar.all": "Todos os eventos",
  "calendar.repeats.daily": "Todos os dias",
  "calendar.repeats.weekly": "Toda semana",
  "calendar.repeats.biweekly": "A cada duas semanas",
  "calendar.repeats.monthly": "Todo mês",

  "articles.title": "Artigos",
  "articles.subtitle": "Notícias e novidades da Brasil Nihon Kiin",
  "articles.none": "Nenhum artigo publicado ainda.",
  "articles.viewsOne": "visualização",
  "articles.viewsOther": "visualizações",

  "contact.title": "Contato",
  "contact.subtitle": "Fale com a Brasil Nihon Kiin",
  "contact.address": "Endereço",
  "contact.phone": "Telefone",
  "contact.mapTitle": "Mapa da Brasil Nihon Kiin",
  "contact.suggestions": "Sugestões",
  "contact.suggestionsText":
    "Sugestões, dúvidas ou críticas? Fale com a gente pelas redes sociais:",

  "login.title": "Entrar",
  "login.email": "E-mail",
  "login.password": "Senha",
  "login.signUp": "Cadastre-se",
  "login.submit": "Entrar",
  "login.submitting": "Entrando...",
  "login.error": "E-mail ou senha inválidos",
  "login.forgot": "Esqueci minha senha",

  "meta.site": "Associação de Go (baduk, weiqi) em São Paulo: aulas, encontros mensais, torneios e a comunidade brasileira de Go.",
  "meta.about": "A história da Brasil Nihon Kiin, fundada em 1989 pelo 9º dan Iwamoto Kaoru, e como falar com a gente em São Paulo.",
  "meta.calendar": "Próximos torneios, encontros e eventos da Brasil Nihon Kiin.",
  "meta.articles": "Notícias e novidades da Brasil Nihon Kiin e da comunidade de Go.",

  "comments.title": "Comentários",
  "comments.signIn": "Entre na sua conta para comentar.",
  "comments.needUsername": "Defina um nome de usuário na sua conta para comentar.",
  "comments.none": "Ainda não há comentários.",
  "comments.placeholder": "Escreva um comentário...",
  "comments.replyPlaceholder": "Escreva uma resposta...",
  "comments.submit": "Comentar",
  "comments.submitReply": "Responder",
  "comments.sending": "Enviando...",
  "comments.reply": "Responder",
  "comments.edit": "Editar",
  "comments.edited": "editado",
  "comments.cancel": "Cancelar",
  "comments.save": "Salvar",
  "comments.saving": "Salvando...",
  "comments.errorEmpty": "O comentário não pode estar vazio.",
  "comments.errorTooLong": "O comentário é longo demais (máximo de 2000 caracteres).",
  "comments.errorGeneric": "Não foi possível enviar o comentário.",
}

export type MessageKey = keyof typeof pt
type Messages = Record<MessageKey, string>

const es: Messages = {
  "nav.products": "Productos",
  "nav.league": "Liga",
  "nav.standings": "Clasificación",
  "nav.calendar": "Calendario",
  "nav.articles": "Artículos",
  "nav.about": "Acerca de",
  "nav.contact": "Contacto",

  "header.openMenu": "Abrir menú",
  "header.closeMenu": "Cerrar menú",
  "header.signIn": "Entrar",
  "header.account": "Mi cuenta",
  "header.themeToLight": "Usar tema claro",
  "header.themeToDark": "Usar tema oscuro",
  "header.language": "Idioma",

  "home.tagline": "La Casa del Go en Brasil",
  "home.about1":
    "Brasil Nihon Kiin es la filial sudamericana del Nihon Kiin, la tradicional asociación japonesa de Go 囲碁 (baduk 바둑 o weiqi 圍棋), con sede en São Paulo. Reunimos a jugadores de todos los niveles, desde el primer contacto con el tablero hasta los torneos de más alto nivel.",
  "home.about2":
    "Ofrecemos clases para principiantes, encuentros mensuales para practicar y aprender, y un calendario de torneos abiertos a la comunidad. ¡Todos son bienvenidos, solo traigan ganas de aprender!",
  "home.learnMore": "Saber más",
  "home.imageAlt": "Sede de Brasil Nihon Kiin, en São Paulo",
  "home.calendarSubtitle": "Próximos eventos y encuentros",
  "home.noEvents": "No hay eventos programados por el momento.",
  "home.articlesSubtitle": "Noticias y novedades de la comunidad",

  "calendar.title": "Calendario",
  "calendar.subtitle": "Próximos eventos y encuentros de Brasil Nihon Kiin",
  "calendar.all": "Todos los eventos",
  "calendar.repeats.daily": "Todos los días",
  "calendar.repeats.weekly": "Cada semana",
  "calendar.repeats.biweekly": "Cada dos semanas",
  "calendar.repeats.monthly": "Cada mes",

  "articles.title": "Artículos",
  "articles.subtitle": "Noticias y novedades de Brasil Nihon Kiin",
  "articles.none": "Aún no hay artículos publicados.",
  "articles.viewsOne": "visualización",
  "articles.viewsOther": "visualizaciones",

  "contact.title": "Contacto",
  "contact.subtitle": "Habla con Brasil Nihon Kiin",
  "contact.address": "Dirección",
  "contact.phone": "Teléfono",
  "contact.mapTitle": "Mapa de Brasil Nihon Kiin",
  "contact.suggestions": "Sugerencias",
  "contact.suggestionsText":
    "¿Sugerencias, dudas o críticas? Escríbenos por las redes sociales:",

  "login.title": "Entrar",
  "login.email": "Correo electrónico",
  "login.password": "Contraseña",
  "login.signUp": "Regístrate",
  "login.submit": "Entrar",
  "login.submitting": "Entrando...",
  "login.error": "Correo o contraseña inválidos",
  "login.forgot": "Olvidé mi contraseña",

  "meta.site": "Asociación de Go (baduk, weiqi) en São Paulo: clases, encuentros mensuales, torneos y la comunidad brasileña de Go.",
  "meta.about": "La historia de Brasil Nihon Kiin, fundada en 1989 por el 9º dan Iwamoto Kaoru, y cómo contactarnos en São Paulo.",
  "meta.calendar": "Próximos torneos, encuentros y eventos de Brasil Nihon Kiin.",
  "meta.articles": "Noticias y novedades de Brasil Nihon Kiin y de la comunidad de Go.",

  "comments.title": "Comentarios",
  "comments.signIn": "Inicia sesión para comentar.",
  "comments.needUsername": "Define un nombre de usuario en tu cuenta para comentar.",
  "comments.none": "Aún no hay comentarios.",
  "comments.placeholder": "Escribe un comentario...",
  "comments.replyPlaceholder": "Escribe una respuesta...",
  "comments.submit": "Comentar",
  "comments.submitReply": "Responder",
  "comments.sending": "Enviando...",
  "comments.reply": "Responder",
  "comments.edit": "Editar",
  "comments.edited": "editado",
  "comments.cancel": "Cancelar",
  "comments.save": "Guardar",
  "comments.saving": "Guardando...",
  "comments.errorEmpty": "El comentario no puede estar vacío.",
  "comments.errorTooLong": "El comentario es demasiado largo (máximo 2000 caracteres).",
  "comments.errorGeneric": "No se pudo enviar el comentario.",
}

const en: Messages = {
  "nav.products": "Products",
  "nav.league": "League",
  "nav.standings": "Standings",
  "nav.calendar": "Calendar",
  "nav.articles": "Articles",
  "nav.about": "About",
  "nav.contact": "Contact",

  "header.openMenu": "Open menu",
  "header.closeMenu": "Close menu",
  "header.signIn": "Sign in",
  "header.account": "My account",
  "header.themeToLight": "Use light theme",
  "header.themeToDark": "Use dark theme",
  "header.language": "Language",

  "home.tagline": "The Home of Go in Brazil",
  "home.about1":
    "Brasil Nihon Kiin is the South American branch of the Nihon Kiin, the traditional Japanese Go 囲碁 (baduk 바둑 or weiqi 圍棋) association, based in São Paulo. We bring together players of every level, from a first encounter with the board to top-level tournaments.",
  "home.about2":
    "We offer classes for beginners, monthly meetups to practice and learn, and a calendar of tournaments open to the community. Everyone is welcome, just bring the will to learn!",
  "home.learnMore": "Learn more",
  "home.imageAlt": "Brasil Nihon Kiin headquarters, in São Paulo",
  "home.calendarSubtitle": "Upcoming events and meetups",
  "home.noEvents": "No events scheduled at the moment.",
  "home.articlesSubtitle": "News and updates from the community",

  "calendar.title": "Calendar",
  "calendar.subtitle": "Upcoming Brasil Nihon Kiin events and meetups",
  "calendar.all": "All events",
  "calendar.repeats.daily": "Every day",
  "calendar.repeats.weekly": "Every week",
  "calendar.repeats.biweekly": "Every two weeks",
  "calendar.repeats.monthly": "Every month",

  "articles.title": "Articles",
  "articles.subtitle": "News and updates from Brasil Nihon Kiin",
  "articles.none": "No articles published yet.",
  "articles.viewsOne": "view",
  "articles.viewsOther": "views",

  "contact.title": "Contact",
  "contact.subtitle": "Get in touch with Brasil Nihon Kiin",
  "contact.address": "Address",
  "contact.phone": "Phone",
  "contact.mapTitle": "Map of Brasil Nihon Kiin",
  "contact.suggestions": "Suggestions",
  "contact.suggestionsText":
    "Suggestions, questions or criticism? Reach us on social media:",

  "login.title": "Sign in",
  "login.email": "E-mail",
  "login.password": "Password",
  "login.signUp": "Sign up",
  "login.submit": "Sign in",
  "login.submitting": "Signing in...",
  "login.error": "Invalid e-mail or password",
  "login.forgot": "Forgot my password",

  "meta.site": "Go (baduk, weiqi) association in São Paulo: classes, monthly meetups, tournaments and Brazil's Go community.",
  "meta.about": "The story of Brasil Nihon Kiin, founded in 1989 by 9-dan Iwamoto Kaoru, and how to reach us in São Paulo.",
  "meta.calendar": "Upcoming Brasil Nihon Kiin tournaments, meetups and events.",
  "meta.articles": "News and updates from Brasil Nihon Kiin and the Go community.",

  "comments.title": "Comments",
  "comments.signIn": "Sign in to comment.",
  "comments.needUsername": "Set a username on your account to comment.",
  "comments.none": "No comments yet.",
  "comments.placeholder": "Write a comment...",
  "comments.replyPlaceholder": "Write a reply...",
  "comments.submit": "Comment",
  "comments.submitReply": "Reply",
  "comments.sending": "Sending...",
  "comments.reply": "Reply",
  "comments.edit": "Edit",
  "comments.edited": "edited",
  "comments.cancel": "Cancel",
  "comments.save": "Save",
  "comments.saving": "Saving...",
  "comments.errorEmpty": "The comment can't be empty.",
  "comments.errorTooLong": "The comment is too long (2000 characters max).",
  "comments.errorGeneric": "The comment could not be sent.",
}

const ALL: Record<Locale, Messages> = { pt, es, en }

export function getMessages(locale: Locale): Messages {
  return ALL[locale]
}

// BCP 47 tag for Intl formatters and <html lang>.
export const INTL_LOCALE: Record<Locale, string> = {
  pt: "pt-BR",
  es: "es",
  en: "en-US",
}
