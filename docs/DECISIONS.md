# Design Decisions

Decisions on points the spec leaves ambiguous. The spec (`docs/SPEC.pdf`) wins over anything here; this
records *why* we chose what we chose when the spec was silent.

## A. Admin role model
> "We will Create a separate endpoint for admin, go with option 3 as the reviewer will not have to write
> a seed script, can just do using UI only and if not UI than simple postman hit."

A dedicated `POST /api/auth/register-admin` endpoint, separate from `POST /api/auth/register`.
Gated by a shared secret (`ADMIN_SIGNUP_SECRET` env var) that must be supplied in the request to
succeed, so the endpoint existing doesn't let anyone self-promote to admin.

## B. Event deletion with existing bookings
> "Go with Option 2, it can be used to do refunds and history will be preserved"

Soft delete: events get an `isDeleted` flag. Deleted events disappear from listings but booking
history (including for refunds) stays intact and queryable.

## C. "Upcoming events" listing and sold-out events
> "Go with option 1"

`GET /api/events` returns all future events regardless of seats remaining, including sold-out ones.
The frontend disables the Book button when `seatsAvailable == 0` or the event has started.

## D. Pagination on list/search endpoints
> "Go with Option 2, we will keep pagination, if it scales, we wont have to do rework on this"

`GET /api/events` and `GET /api/events/search` take `?page=&limit=` with sane defaults
(`page=1`, `limit=20`).

## E. Event code format
> "Go with option 1"

Free-text string `eventCode`, uniqueness enforced by a unique DB constraint/index. No pattern
validation beyond non-empty.

## F. Password rules
> "Go with Option 2. Its better to have complex passwords"

Zod-enforced complexity on registration: minimum length plus at least one uppercase, one lowercase,
one digit, and one symbol.

## G. Cancellation window
> "Any user can cancel the booking anytime before the show starts, once the show is on, cancellation
> is not allowed"

Cancel is allowed any time up to `event.dateTime`. Once `now >= event.dateTime`, cancellation is
rejected (400), matching the same cutoff used for the "no past events" booking rule.

## H. Token strategy
> "Option 3: Use access + refresh pair, it makes it easy and the user does not need to login after
> every fixed period, keeps it easy to use"

JWT access token (short-lived, e.g. 15m) plus a refresh token delivered as an httpOnly, secure
cookie. A hashed copy of each issued refresh token is stored server-side (a `RefreshToken` table)
so tokens can be looked up, rotated on use, and revoked (e.g. on logout or reuse detection).
`POST /api/auth/refresh` exchanges a valid refresh cookie for a new access token (and rotates the
refresh token).

## I. Database
> "for database we are using PostgreSQL, i will use a Neon postgresql database, u can use a local for
> local use on this machine."

PostgreSQL via Prisma ORM (chosen over Drizzle/raw `pg` for migration tooling and typed client,
given the kata's timeframe). Local Postgres instance for development on this machine; Neon Postgres
for the deployed/shared instance. Connection string supplied via `DATABASE_URL` env var, so
switching between local and Neon is a config change only. This overrides the Mongo/Mongoose line
originally in `CLAUDE.md`; that file's Stack section has been updated to match.

Search filters (name, venue, category, date range, price range) are optional and combine with AND
semantics, confirmed as proposed.

## J. Frontend HTTP client
> "Add axios"

Axios instead of a plain `fetch` wrapper, for its interceptor support (attaching the access token to
every request, centralizing 401/refresh handling, consistent error shaping). New dependency, chosen
over no-dependency `fetch` for that ergonomics gain.

## K. Frontend access token storage
> "In-memory (React context only) (Recommended)"

The access token lives only in React state via an auth context, never in `localStorage` or
`sessionStorage`, so it isn't readable by an injected script. It doesn't survive a full page reload;
on app load, the client calls `POST /api/auth/refresh` once (using the httpOnly refresh cookie) to
silently re-establish a session if one exists.

## L. Attaching the access token to API requests
> "Axios interceptor + module-level token mirror (Recommended)"

`AuthContext` calls a setter in `httpClient.ts` on login/logout that mirrors the token into a
module-level variable; a request interceptor reads it and adds `Authorization: Bearer <token>`.
Keeps `*.api.ts` call sites simple (no token parameter threading through every authenticated call),
while the token itself still lives only in memory, never in storage.

## M. My bookings display without event details
> "Show what's available now (Recommended)"

`GET /bookings/me` returns bookings with no event name/venue/date (no join, and there's no
single "get event by id" endpoint). My Bookings shows eventId, ticket count, total price, status,
and a Cancel button, using only what the API already returns, rather than pausing to extend the
backend. Event name/venue can be added later as its own small slice if wanted.

## N. Client-side admin detection
> "Decode the JWT payload client-side (Recommended)"

The login response only returns `{ accessToken }`, with role embedded in the JWT itself. Rather
than changing the login response shape, AuthContext base64-decodes the access token's payload
(no signature check, display-only) to read `role` and exposes `isAdmin` alongside the token.
The server's `requireAdmin` middleware remains the actual enforcement; this is purely cosmetic
(showing/hiding admin forms), per `.claude/rules/frontend.md`'s "UI checks are a convenience."

## O. Deployment topology
> "neon as database, backend will go on render and frontend will be hosted on vercel, also i want
> to add uptime robot for monitoring if the site is down and a small hit so that render does not
> sleep and avoid cold server issue as i would be using free tier, also in render pls use docker as
> the runtime"

Neon Postgres (database), Render Web Service running the server's Dockerfile (backend), Vercel
(static frontend build). Since Render and Vercel are different sites, not just different ports like
local dev, this required adding CORS (allow-listing `CORS_ORIGIN`, a new env var) and switching the
refresh cookie to `sameSite: "none"` in production (still `secure`, still `httpOnly`). UptimeRobot
hits `GET /api/health` on an interval short enough to keep the free-tier Render instance from
spinning down, and doubles as uptime monitoring.

## P. Frontend visual design
> "Bold/vibrant" for style; "Yes, add lucide-react (Recommended)" for icons

The client had Tailwind installed since scaffolding but no component ever actually used it - every
screen was plain unstyled HTML, since each slice was scoped to behaviour only. This slice (treated
as its own, no new backend behaviour) applies a bold/vibrant visual design throughout: saturated
accent color, gradients, stronger visual accents, mobile-first responsive layouts. Adds
`lucide-react` (small, tree-shakeable) for nav/button icons instead of text-only controls.

## Q. Landing page and logged-out visitors
> "Real events if logged in, sign-up CTA if not (Recommended)"

`/` becomes a landing page; the event list moves to `/events`. `GET /api/events` requires login per
the spec, so the landing page shows a "Recommended events" row from the API only when logged in, and
a sign-in/sign-up call to action otherwise. No backend change.

## R. Palette revised (supersedes the colours in P)
> "Dark header + coral-red accent (Recommended)"

UI layout takes reference from bookmyshow.com (dark top bar with search, hero banner, category
tiles, poster-style cards, horizontal rows) using our own "Ticketly" branding, not theirs. Palette
moves from indigo/fuchsia gradients to a charcoal header/hero with a coral-red primary accent.
Decision P's other choices (bold style, lucide-react icons) still stand.

## S. Logged-out visitors on protected pages
> "Redirect to login, then back (Recommended)"

The spec marks the events API as protected, so the API stays as it is. On the client, `/events`,
`/my-bookings` and `/admin` sit behind a route guard: a logged-out visitor is redirected to
`/login`, and after logging in lands back on the page they asked for, including its query string
(e.g. `/events?category=Music`). Without that, those pages rendered and showed the server's
"authentication required" error.

## T. Sign-up logs the user in
> "Auto-login on the client (Recommended)"

After a successful register, the client calls the existing login with the same credentials and
goes to `/events`. No backend or API contract change. If that login call fails, the account
still exists, so the form says so and points the user to the login page.

## U. Production-polish pass (decisions delegated to the AI)
> "dont ask me for apporvals , decide everything yourself ... if it does not feel or work like a production level website , fix it and commit things urself"

The user handed over the product/UX calls for this pass. Choices made, after walking every feature in
real Chrome at desktop and phone sizes:

- **Session survives reloads**: the client restores the session from the existing httpOnly refresh
  cookie on load and retries a request once after a 401 (one shared refresh, since tokens rotate).
- **Bookings show what was booked**: `GET /bookings/me` includes a fixed event summary (code, name,
  venue, category, date). Cancelling asks for confirmation; started events show why they can't be
  cancelled. The client tolerates bookings without the summary (older backend during a deploy).
- **Booking controls**: a stepper bounded by seats available and a per-booking cap of 10 (a common
  ticketing limit; the server still enforces seats), with a live total and "only N seats left" at 10
  or fewer.
- **Event browsing**: filters (name, venue, dates, price in dollars, category) live in the URL so
  results survive reloads and can be shared; impossible ranges are explained, not sent; "Load more"
  pages through results (the API returns 10 per page).
- **Admin**: category is a dropdown of the site categories (the filters match exactly), price is
  entered in dollars and stored in cents, the form validates and resets after create, a past date is
  only rejected for new events or a changed date, and delete asks for confirmation.
- **Auth pages**: a live password checklist mirroring the server rules, show/hide password,
  cross-links, logged-in users skip /login and /register, logout returns home.
- **Resilience and finish**: 404 page, app-wide error boundary, per-page tab titles, scroll to top.
- **Demo data**: `npm run db:seed` (idempotent; refuses default passwords in production).
- **End-to-end tests**: Playwright in the installed Chrome (`npm run test:e2e`), see `client/e2e/README.md`.
