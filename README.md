# Ticketly: event ticket booking system

A full-stack ticket booking app, built test-first as a TDD kata.

**Live demo:** https://book-kro-com.vercel.app (the backend is on a free tier, so the first request can be slow)

- Visitors browse and search upcoming events, then book seats.
- They can cancel a booking any time before the event starts.
- Admins create, edit and delete events, and can add seats to an event.

The server enforces every rule, including seat availability (with atomic updates, so two buyers can't take the last seat), no bookings for past events, and the cancellation cutoff. The UI explains each rule before the user runs into it.

![Landing page](docs/screenshots/01-landing.png)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Screenshots](#screenshots)
- [Run it locally](#run-it-locally)
- [Demo accounts](#demo-accounts)
- [Tests and test report](#tests-and-test-report)
- [API](#api)
- [Project layout and design decisions](#project-layout-and-design-decisions)
- [Deployment](#deployment)
- [My AI usage](#my-ai-usage)

## Features

**Visitors and users**
- Sign up with a live password-rules checklist. Signing up logs you in.
- Log in. The session survives page reloads: a short-lived access token plus a rotating refresh token in an httpOnly cookie.
- Open a protected page while logged out and you go to the login page, then straight back to where you were.
- Browse upcoming events and search them by name, venue, date range, price range and category.
  - Filters are kept in the URL, so results survive a reload and can be shared.
  - Impossible ranges (for example, a "from" date after the "to" date) are explained before anything is sent.
  - "Load more" pages through the results.
- Book 1–10 tickets with a stepper that shows a live total.
  - Events with few seats left show "Only N seats left".
  - Sold-out and already-started events have a disabled Book button and say why.
- My Bookings lists what you booked (event, venue, date, seats, total), split into Upcoming and Past & cancelled.
- Cancel a booking (with a confirmation step) any time before the event starts.

**Admins**
- Create, edit and delete events.
  - The form checks your input before sending it.
  - Price is entered in dollars and stored in cents.
  - Category is picked from a list.
- Add seats to an existing event.
- Deleting an event asks for confirmation. Events are soft-deleted, so booking history is kept.

**Finish**
- Mobile-first, accessible UI: labelled inputs, keyboard support, visible focus states.
- A 404 page, an app-wide error boundary, and per-page tab titles.
- Every data view handles its loading, empty, error and success states.
- Errors share one JSON shape, `{ "error": { "code", "message" } }`, and the server's messages are shown to the user as readable text.

## Tech stack

| | |
|---|---|
| Backend | Node.js, TypeScript (strict), Express 5, Prisma, PostgreSQL, Zod, JWT (access + refresh), bcrypt |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, axios |
| Tests | Jest + Supertest against a real Postgres (server); Vitest + Testing Library (client); Playwright in Chrome (end-to-end) |
| Infra | Docker Compose for local Postgres; Neon + Render + Vercel for deployment |

## Screenshots

| Events, search and filters | Sold-out / low-seat states |
|---|---|
| ![Events](docs/screenshots/03-events.png) | ![Sold out](docs/screenshots/06-sold-out.png) |
| ![Search filters](docs/screenshots/04-search-filters.png) | ![My bookings](docs/screenshots/07-my-bookings.png) |

| Sign up (live password rules) | Admin dashboard |
|---|---|
| ![Register](docs/screenshots/02-register.png) | ![Admin](docs/screenshots/09-admin.png) |

| Logged-in landing | Mobile landing | Mobile events |
|---|---|---|
| ![Landing, logged in](docs/screenshots/08-landing-recommended.png) | ![Mobile landing](docs/screenshots/10-mobile-landing.png) | ![Mobile events](docs/screenshots/11-mobile-events.png) |

## Run it locally

Prerequisites: Node.js 20+, npm, and Docker (for Postgres).

### 1. Database

```bash
docker compose up -d
```

This starts Postgres 16 on `localhost:5434` (user `ticketing`, password `ticketing`). It creates two databases: `ticketing` for development and `ticketing_test` for the test suite.

### 2. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env      # then fill in the values below
npx prisma migrate deploy # create the tables
npm run db:seed           # optional: demo accounts + 12 sample events
npm run dev               # http://localhost:4000
```

Environment variables, validated at startup by `server/src/config/env.ts`:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string, e.g. `postgresql://ticketing:ticketing@localhost:5434/ticketing` |
| `DATABASE_URL_TEST` | Test database, e.g. `.../ticketing_test` (required when running `npm test`) |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Two different long random strings |
| `ADMIN_SIGNUP_SECRET` | Shared secret needed to register an admin |
| `CORS_ORIGIN` | Frontend origin(s), comma-separated. Default `http://localhost:5173` |
| `PORT` | Default `4000` |

`npm run dev` doesn't watch for changes, so restart it after editing server code.

### 3. Frontend (`client/`)

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

The client calls `http://localhost:4000/api` by default. To point it at another backend, set `VITE_API_URL` (e.g. `VITE_API_URL=https://your-api.example.com/api`).

## Demo accounts

After `npm run db:seed`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ticketly.local` | `Admin!2345` |
| User | `user@ticketly.local` | `User!2345` |

The seed is idempotent. In production it refuses to use these default passwords: set `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` (and optionally the matching `SEED_*_EMAIL`).

Without the seed, you can create an admin with a single API call. Ordinary users sign up in the UI.

```bash
curl -X POST http://localhost:4000/api/auth/register-admin \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"Str0ng!Pass","adminSecret":"<ADMIN_SIGNUP_SECRET>"}'
```

## Tests and test report

| Suite | Command | Result | Statement / branch coverage |
|---|---|---|---|
| Server (unit + integration, real Postgres) | `cd server && npm run db:migrate:test && npm test` | **95 / 95 passed** | 98.0% / 90.0% |
| Client (components + hooks + API module) | `cd client && npm test` (`npm run test:coverage` for coverage) | **123 / 123 passed** | 95.7% / 93.6% |
| End-to-end (Playwright, Chrome, desktop + mobile) | `cd client && npm run test:e2e` (setup in [client/e2e/README.md](client/e2e/README.md)) | **4 / 4 passed** | n/a |

The full report and raw output are in [docs/test-report/](docs/test-report/README.md).

Every behaviour was built red → green → refactor. The git history shows a `test:` commit, with the failing test, before each `feat:`/`fix:` commit.

## API

All routes live under `/api`. Authenticated routes need `Authorization: Bearer <accessToken>`.

| Method | Path | Who | |
|---|---|---|---|
| POST | `/auth/register` | anyone | Create a user account |
| POST | `/auth/register-admin` | anyone with `ADMIN_SIGNUP_SECRET` | Create an admin account |
| POST | `/auth/login` | anyone | Returns an access token and sets the refresh cookie |
| POST | `/auth/refresh` | refresh cookie | Rotates the refresh token, returns a new access token |
| POST | `/auth/logout` | refresh cookie | Revokes the refresh token |
| GET | `/events?page=&limit=` | user | Upcoming events (10 per page by default) |
| GET | `/events/search?name=&venue=&category=&dateFrom=&dateTo=&priceMin=&priceMax=&page=` | user | Search |
| POST | `/events` | admin | Create an event |
| PUT | `/events/:id` | admin | Update an event |
| DELETE | `/events/:id` | admin | Soft-delete an event |
| POST | `/events/:id/add-seats` | admin | Add seats |
| POST | `/events/:id/book` | user | Book seats |
| GET | `/bookings/me` | user | My bookings, with an event summary |
| POST | `/bookings/:id/cancel` | owner | Cancel before the event starts |
| GET | `/health` | anyone | Health check |

## Project layout and design decisions

```
server/   routes -> controllers -> services -> repositories (business rules only in services)
          prisma/ schema + migrations, scripts/ seed, tests/ unit + integration
client/   src/features/{auth,events,bookings,admin}, src/lib (http client, dates), tests/, e2e/
docs/     SPEC.pdf, DECISIONS.md, PLAN.md, DEPLOYMENT.md, screenshots/, test-report/
```

- [docs/DECISIONS.md](docs/DECISIONS.md) records every design decision where the spec was silent, in the decision-maker's own words. Examples: the admin role model, soft deletes, pagination, password rules, the cancellation window and the token strategy.
- [docs/PLAN.md](docs/PLAN.md) holds the data model, the API contract and the TDD slice order.

## Deployment

The target setup is Neon (Postgres), Render (Docker backend) and Vercel (frontend). [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) has the steps.

## My AI usage

**Tool:** Claude Code (Anthropic), used in the terminal and in VS Code throughout the project.

**How it was used**
- **Ground rules first.** `CLAUDE.md` and `.claude/rules/` set strict TDD, one behaviour at a time, no weakened tests, and no new dependencies without a reason. I made the design decisions; the AI offered 2–3 options with trade-offs where the spec was silent, and recorded my choice in `docs/DECISIONS.md`.
- **Writing the code.** The AI wrote each failing test, showed it failing, then wrote the minimum code to pass and committed each step. Commits it helped with carry a `Co-authored-by: Claude` trailer.
- **Fixing bugs.** For each bug, the AI stated a hypothesis, showed the evidence, and wrote a failing test that reproduced the bug before fixing it.
- **Final polish.** For the last UI/UX pass I let the AI make the calls (recorded as decision U). It drove the real app in Chrome, filled in every form, and fixed whatever didn't feel production-ready.
- **Tests and docs.** The AI added the Playwright journey, took the screenshots, and drafted this README.

**Prompt history**

The complete, unedited Claude Code session is in [`prompts/`](prompts/). It holds every prompt I wrote and every response, tool call and test run from the AI, in Claude Code's JSONL transcript format, one JSON object per line. The design questions and my answers in it match the quotes in `docs/DECISIONS.md`.

**Reflection**

> _To be written by the author in their own words._
