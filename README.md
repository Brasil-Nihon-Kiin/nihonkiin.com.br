# Brasil Nihon Kiin

Website and online store for Brasil Nihon Kiin, a Go (Baduk) association in Brazil.

- Next.js (App Router) + React
- Drizzle ORM + Postgres (Neon / Vercel Postgres)
- Payments: Mercado Pago (Pix, boleto, credit card)
- Shipping: Melhor Envio (quotes + labels across Correios and private carriers)
- Auth: Auth.js (credentials)
- Calendar: FullCalendar, with events linking to related articles

## Users and league

- Everyone who signs up is a **user**. Moderators (`moderator = true`) manage the league; promote one with `npm run db:moderator -- someone@example.com`.
- The league (`/liga`) is public. Moderators can create leagues and divisions, add users to a division and record games from the same page.
- Tests: `npm test`. See `CLAUDE.md` for the TDD, commit and audit rules.
- Schema changes are applied with `npx drizzle-kit push`.
