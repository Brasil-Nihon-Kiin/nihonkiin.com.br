# Brasil Nihon Kiin

Site e loja online da Brasil Nihon Kiin, uma associação de Go (Baduk) no Brasil.

- Next.js (App Router) + React
- Drizzle ORM + Postgres (Neon / Vercel Postgres)
- Pagamentos: Mercado Pago (Pix, boleto e cartão de crédito)
- Frete: Melhor Envio (cotações e etiquetas, Correios e transportadoras privadas)
- Autenticação: Auth.js (e-mail e senha)
- Calendário: FullCalendar, com eventos ligados a artigos relacionados

## Como rodar

1. `npm install`
2. Crie o `.env` a partir do `.env.example` (banco de dados, `AUTH_SECRET`, Mercado Pago, Melhor Envio).
3. `npm run dev` e abra <http://localhost:3000>.

## Usuários e liga

- Quem se cadastra é um **usuário**. Os papéis são `moderator` e `admin`; o admin pode tudo o que o moderador pode. Para dar um papel: `npm run db:roles -- alguem@exemplo.com admin moderator` (acrescente `--remove` para tirar).
- A liga (`/liga`) é pública. Moderadores criam ligas e divisões, escalam usuários e registram partidas na própria página.
- Testes: `npm test`. As regras de TDD, commits e auditorias estão em `CLAUDE.md`.
- Mudanças no esquema viram migrações: `npm run db:generate -- --name <nome>` e `npm run db:migrate`. Não use `drizzle-kit push`.
