# Event Ticket Booking System

TDD kata. Full requirements are in `docs/SPEC.pdf`. The spec wins over anything here.

## Stack
- `server/`: Node.js, TypeScript (strict), Express, PostgreSQL (Neon for deployed/shared use, local Postgres for this machine) with Prisma, Zod, JWT (access + refresh pair), bcrypt
- `client/`: React, TypeScript, Vite, Tailwind, React Router
- Tests: Jest + Supertest (server), Vitest + Testing Library (client)

## How we work
- I make the design decisions. When the spec is silent or ambiguous, give me 2-3 options with trade-offs and wait. Record my choice in `docs/DECISIONS.md` using my wording.
- One small behaviour at a time. Do not build ahead of the current step.
- Strict TDD: (1) write one failing test, run it, show me the failure; commit `test: ...`. (2) write the minimum code to pass; commit `feat: ...`. (3) refactor with tests green; commit `refactor: ...` if anything changed.
- A test must fail for the right reason before any implementation is written.
- Never weaken, skip or delete a test to make it pass.
- Before fixing a bug: state your hypothesis, show the evidence, write a failing test that reproduces it.
- Do not add a dependency without telling me why.
- Never rewrite git history (no amend, rebase, squash or force push).

## Commits
- Conventional messages that explain why, with a body saying what the AI did and what I changed.
- End every AI-assisted commit with the co-author trailer, exactly once:
  `Co-authored-by: Claude <AI@users.noreply.github.com>`
- Show me the diff and message before committing.

## Commands

### server/
- Install: `npm install`
- Dev: `npm run dev`
- Test: `npm test` (Jest + Supertest against a real local Postgres test DB; `npm run db:migrate:test` applies pending migrations to it)
- Build: `npm run build`

### client/
- Install: `npm install`
- Dev: `npm run dev`
- Test: `npm test` (Vitest + Testing Library + jsdom)
- Lint: `npm run lint`
- Build: `npm run build`
