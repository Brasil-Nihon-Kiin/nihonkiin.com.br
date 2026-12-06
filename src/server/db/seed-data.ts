export const demoProducts = [
  {
    slug: "kit-de-go",
    name: "Kit de Go",
    description:
      "Kit completo para jogar Go (baduk): tabuleiro dobrável de madeira e pedras de vidro em preto e branco. Ideal para iniciantes e jogadores casuais que querem uma experiência autêntica em casa.",
    priceCents: 25000,
    weightGrams: 2000,
    heightCm: 40,
    widthCm: 40,
    lengthCm: 10,
    imageUrl: "/kit_go_philippe_fanaro.jpg",
    stockQuantity: 18,
    active: true,
  },
  {
    slug: "kit-de-go-deluxe",
    name: "Kit de Go Deluxe",
    description:
      "Versão premium do nosso kit de Go (baduk), com tabuleiro de madeira maciça e pedras de vidro de acabamento especial. Perfeito para quem já joga com frequência e quer um conjunto mais refinado.",
    priceCents: 39000,
    weightGrams: 2500,
    heightCm: 40,
    widthCm: 40,
    lengthCm: 12,
    imageUrl: "/kit_go_philippe_fanaro.jpg",
    stockQuantity: 7,
    active: true,
  },
  {
    slug: "kit-de-go-viagem",
    name: "Kit de Go de Viagem",
    description:
      "Versão compacta e leve do kit de Go (baduk), com tabuleiro dobrável e peças pequenas que cabem em qualquer mochila. Ideal para levar em viagens, parques ou encontros com amigos.",
    priceCents: 15000,
    weightGrams: 900,
    heightCm: 25,
    widthCm: 25,
    lengthCm: 6,
    imageUrl: "/kit_go_philippe_fanaro.jpg",
    stockQuantity: 32,
    active: true,
  },
]

export const demoArticles = [
  {
    slug: "torneio-aberto-de-go-de-sao-paulo-2026",
    title: "Torneio Aberto de Go de São Paulo 2026",
    excerpt:
      "A Brasil Nihon Kiin promove mais uma edição do tradicional torneio aberto, reunindo jogadores de todos os níveis.",
    content:
      "A Brasil Nihon Kiin tem a honra de anunciar o Torneio Aberto de Go de São Paulo 2026, aberto a jogadores de todos os níveis, do kyu iniciante ao dan mais experiente.\n\nO torneio será disputado em sistema suíço, com premiação para os melhores colocados em cada faixa de nível. Inscrições podem ser feitas presencialmente no dia ou antecipadamente pelo nosso e-mail de contato.\n\nContamos com a presença de toda a comunidade para mais um dia de Go, confraternização e aprendizado.",
    author: "Comissão de Competições",
  },
  {
    slug: "encontro-mensal-de-go-julho",
    title: "Encontro Mensal de Go — Julho",
    excerpt:
      "Nosso encontro mensal para jogar, estudar partidas e receber orientação de jogadores mais experientes.",
    content:
      "Todo mês, a Brasil Nihon Kiin reúne jogadores de Go para uma tarde de partidas livres, revisão de jogos e trocas de experiência entre iniciantes e veteranos.\n\nNão é necessário se inscrever com antecedência: basta chegar, trazer vontade de jogar e, se tiver, seu próprio tabuleiro. Tabuleiros e pedras também estarão disponíveis no local.",
    author: "Secretaria da Brasil Nihon Kiin",
  },
]

export const demoEvents = [
  {
    slug: "torneio-aberto-sp-2026",
    title: "Torneio Aberto de Go de São Paulo",
    description: "Torneio classificatório aberto a jogadores de todos os níveis.",
    location: "Associação Nihon Kiin do Brasil, São Paulo - SP",
    startsAt: new Date("2026-08-15T09:00:00-03:00"),
    endsAt: new Date("2026-08-15T18:00:00-03:00"),
    articleSlug: "torneio-aberto-de-go-de-sao-paulo-2026",
  },
  {
    slug: "encontro-mensal-julho-2026",
    title: "Encontro Mensal de Go",
    description: "Sessão aberta para praticar e aprender Go.",
    location: "Associação Nihon Kiin do Brasil, São Paulo - SP",
    startsAt: new Date("2026-07-19T14:00:00-03:00"),
    endsAt: new Date("2026-07-19T17:00:00-03:00"),
    articleSlug: "encontro-mensal-de-go-julho",
  },
  {
    slug: "aula-aberta-iniciantes-agosto-2026",
    title: "Aula Aberta para Iniciantes",
    description: "Aula introdutória gratuita para quem quer aprender a jogar Go.",
    location: "Online",
    startsAt: new Date("2026-08-02T19:00:00-03:00"),
    endsAt: new Date("2026-08-02T20:30:00-03:00"),
    articleSlug: null as string | null,
  },
]
