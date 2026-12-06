# CLAUDE.md

Directives for Claude Code in this repository (Brasil Nihon Kiin: Next.js, Drizzle, Auth.js).

## Test-Driven Development

- Write the failing test first, watch it fail, then write the minimum code to pass, then refactor.
- Every behavior change or bug fix starts with a test. For a bug, first write a test that reproduces it.
- Put business logic (rankings, league standings, result parsing, validation) in pure functions under `src/utils/` so it can be tested without a database or React.
- Tests live next to the code as `*.test.ts` and run with Vitest: `npm test` (single run) or `npm run test:watch`.
- Before every commit, `npm test`, `npx tsc --noEmit` and `npm run lint` must all pass.
- UI-only markup changes don't need a unit test, but anything they depend on does.

## Commits and pushes

- Claude takes care of commits and pushes; the user doesn't need to ask each time.
- Work on a branch, never directly on `master`. Branch names are short and descriptive.
- Commit in small, logical steps (one concern per commit), each with a message that explains the *why*. Tests and the code they cover go in the same commit.
- Push the current branch after committing. Never force-push, never rewrite pushed history, never push to `master`, and don't merge pull requests.
- Never commit secrets (`.env*`, tokens). Never skip hooks.

## Migrations

- Claude takes care of database migrations: generate with `npm run db:generate -- --name <short_name>` after any `schema.ts` change, review the SQL, apply with `npm run db:migrate`, and commit the `drizzle/` folder together with the schema change.
- Never use `drizzle-kit push` and never edit an applied migration; fix forward with a new one.
- Migrations only add or loosen things unless the user explicitly approves a destructive change (dropping tables or columns, narrowing types).
- The database is shared with the store in production: before applying, say what will run. Roles are granted with `npm run db:roles`, never by hand-written SQL.

## Environment variables

- Claude takes care of environment variables too: local ones in `.env` (git-ignored) and the ones on Vercel (`vercel env add/ls`, then `vercel redeploy` so they apply).
- Production needs its own `AUTH_SECRET` (never reuse the local one) and `NEXT_PUBLIC_BASE_URL=https://bnhk.vercel.app`. Values that already exist in `.env` (e.g. `RESEND_API_KEY`) are copied over without printing them.
- Never print secret values in output or commit them; mark secrets `--sensitive` on Vercel. Say which variables were added.

## Audits every 20 commits

- Count commits on the working branch since the last audit: `git rev-list --count <last-audit-commit>..HEAD`. Find the last audit with `git log --grep='^audit:' -1`.
- When the count reaches 20, stop feature work and run an audit before continuing.
- The audit covers:
  - **Security:** authorization on every server action (moderator checks), input validation, secrets, auth/session handling, webhook verification.
  - **Correctness:** review the diff since the last audit for bugs and broken edge cases.
  - **Tests:** coverage gaps in the logic under `src/utils/` and `src/server/`.
  - **Dependencies:** `npm audit`, unused or duplicated packages.
  - **Cleanup:** dead code, duplicated helpers, stale docs/TODOs.
- Record the findings in `AUDITS.md` (date, commit range, findings, what was fixed, what was deferred), fix what is cheap, and commit with the message prefix `audit:` so the next count can find it.

## Project conventions

- The UI is in Portuguese (pt-BR). Routes are in Portuguese too (`/liga`, `/entrar`, `/conta`).
- Roles: `admin` can do everything a `moderator` can, plus manage roles (see `canModerate` / `canManageRoles` in `src/utils/roles.ts`).
- People who sign in are **users** (`usersTable`). A *player* will later be a specific kind of user, not a separate table.
- Path aliases (`@db`, `@server`, `@utils`, `@components`, `@styles`, `@i18n/*`) are in `tsconfig.json`.
- Languages: Portuguese (default), Spanish and English. Texts live in `src/i18n/messages.ts` (Portuguese is the source; the other two must have every key). Server components use `getT()` from `@i18n/server`, client components `useT()` from `@i18n/client`. New user-facing text on public pages goes through it. The admin forms (articles, events) stay Portuguese-only.
- Articles and calendar events are edited by admins only (`canEditContent`), via the plus buttons on `/artigos` and `/calendario`.
- A dark theme is planned: avoid adding hard-coded colors beyond the existing neutral palette so it can be themed later.
