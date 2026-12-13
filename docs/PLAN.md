# Plan: Event Ticket Booking System

Companion to `docs/DECISIONS.md` (the *why*). This is the *what/how*: folder structure, data model,
API contract, and the TDD slice sequence we're working through. Spec is `docs/SPEC.pdf`; it wins over
this file if they ever disagree. Update this file as slices complete or the design changes.

Also governed by `.claude/rules/backend.md` (layering, atomic seat updates, money as integer, error
shape, config validation) — that file wins over this one if they ever disagree.

## Folder structure

Layering per `.claude/rules/backend.md`: routes → controllers → services → repositories. Business
rules live only in services. Services take their repositories and a `Clock` (so tests can control
time) through the constructor.

```
server/
  prisma/
    schema.prisma
    migrations/
  src/
    config/            # env loading + validation at startup, prisma client singleton
    modules/
      auth/
        auth.routes.ts
        auth.controller.ts
        auth.service.ts       # register/login/refresh/logout rules, takes UserRepository + RefreshTokenRepository + Clock
        user.repository.ts
        refresh-token.repository.ts
      events/
        events.routes.ts
        events.controller.ts
        events.service.ts     # takes EventRepository + Clock
        event.repository.ts
      bookings/
        bookings.routes.ts
        bookings.controller.ts
        bookings.service.ts   # takes BookingRepository + EventRepository + Clock
        booking.repository.ts
    middleware/          # authenticate, requireAdmin, errorHandler (single { error: { code, message } } shape)
    utils/                # jwt (sign/verify access+refresh), password hashing, Clock interface + SystemClock impl
    app.ts                # express app, no listen()
    server.ts             # listen(), imported only by entrypoint
  tests/
    unit/                  # services tested with fake repositories + fake Clock, no DB
    integration/           # supertest against app.ts + real local Postgres test DB
  .env.example              # DATABASE_URL, JWT secrets, ADMIN_SIGNUP_SECRET
  package.json
client/
  src/
    pages/               # Home, Login, Register, MyBookings, AdminEvents
    components/
    api/                 # fetch wrappers
    context/             # auth context
  tests/
docs/
  SPEC.pdf
  DECISIONS.md
  PLAN.md
prompts/
```

## Data model (Prisma, Postgres)

```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  passwordHash  String
  role          Role      @default(USER)
  bookings      Booking[]
  refreshTokens RefreshToken[]
  createdAt     DateTime  @default(now())
}
enum Role { USER ADMIN }

model Event {
  id             String    @id @default(uuid())
  eventCode      String    @unique
  name           String
  venue          String
  category       String
  dateTime       DateTime  // stored UTC
  priceCents     Int       // money as integer, smallest currency unit — never a float/Decimal
  seatsAvailable Int
  isDeleted      Boolean   @default(false)
  bookings       Booking[]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@index([dateTime])
  @@index([category])
}

model Booking {
  id          String        @id @default(uuid())
  userId      String
  eventId     String
  user        User          @relation(fields: [userId], references: [id])
  event       Event         @relation(fields: [eventId], references: [id])
  tickets         Int
  totalPriceCents Int           // priceCents at time of booking × tickets, never recomputed from current price
  status      BookingStatus @default(CONFIRMED)
  bookedAt    DateTime      @default(now())
  cancelledAt DateTime?

  @@index([userId])
  @@index([eventId])
}
enum BookingStatus { CONFIRMED CANCELLED }

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tokenHash String   @unique
  revoked   Boolean  @default(false)
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([userId])
}
```

**Oversell / double-cancel protection**: no read-then-write in application code. Booking does a
single conditional update — `UPDATE events SET seats_available = seats_available - :tickets WHERE id
= :id AND seats_available >= :tickets` (Prisma `updateMany` with a `seatsAvailable: { gte: tickets }`
guard, checked via the returned row count) — inside a transaction with the booking insert. Cancel
uses the same pattern: credit seats back only if the booking row is currently `CONFIRMED`, flipping
it to `CANCELLED` in one conditional update. "Is the event in the past" checks go through the
injected `Clock` (never `new Date()` inline in a service), so tests can simulate past/future events
deterministically.

## API contract

| Endpoint | Auth | Success | Failure |
|---|---|---|---|
| POST /api/auth/register | none | 201 `{id, email}` | 400 validation, 409 duplicate email |
| POST /api/auth/register-admin | none (gated) | 201 `{id, email}` | 400 validation, 403 wrong/missing `adminSecret`, 409 duplicate email |
| POST /api/auth/login | none | 200 `{accessToken}` + sets httpOnly `refreshToken` cookie | 401 invalid credentials |
| POST /api/auth/refresh | refresh cookie | 200 `{accessToken}`, rotates refresh cookie | 401 missing/invalid/revoked |
| POST /api/auth/logout | access token | 200, revokes current refresh token record | 401 |
| POST /api/events | admin | 201 `{event}` | 400 validation, 401, 403, 409 duplicate code |
| GET /api/events | user | 200 `{events: [], page, limit, total}` | 401 |
| GET /api/events/search | user | 200 `{events: [], page, limit, total}` | 400 bad range, 401 |
| PUT /api/events/:id | admin | 200 `{event}` | 400, 401, 403, 404, 409 |
| DELETE /api/events/:id | admin | 200 `{message}` (soft delete) | 401, 403, 404 |
| POST /api/events/:id/book | user | 201 `{booking}` | 400 (bad tickets/past event/insufficient seats), 401, 404 |
| POST /api/events/:id/add-seats | admin | 200 `{event}` | 400, 401, 403, 404 |
| GET /api/bookings/me | user | 200 `{bookings: []}` | 401 |
| POST /api/bookings/:id/cancel | user | 200 `{booking}` | 400 (already cancelled/event started), 401, 403 (not owner), 404 |

All error bodies, from one central error handler: `{ error: { code, message } }` (e.g. `{ error: {
code: "DUPLICATE_EVENT_CODE", message: "An event with this code already exists." } }`).

`GET /api/events/search` filters (all optional, combine with AND): `name, venue, category, dateFrom,
dateTo, priceMin, priceMax`, plus `page`/`limit` pagination shared with `GET /api/events`. Free-text
filters (`name`, `venue`) are escaped before use in a SQL `LIKE`/`ILIKE` pattern so a filter value
can't inject wildcard or pattern-control characters.

Role is never read from the request body/JWT claims a client could forge into a privilege change —
`register` always creates `role: USER` server-side; only `register-admin` (gated by
`ADMIN_SIGNUP_SECRET`) can create an admin, and no endpoint lets a user change their own role.

## TDD slice sequence

Checked off as each slice's test/feat/refactor commits land.

- [x] 1. App bootstrap — Express + Jest + Supertest wired, real local Postgres test DB connected, trivial health-check test first.
- [x] 2. User registration — happy path, duplicate email, validation failures (incl. password complexity).
- [x] 3. Login — valid credentials → access token + refresh cookie; wrong password; unknown user.
- [x] 3a. Register-admin — happy path with correct `adminSecret`; 403 wrong secret (missing secret is 400 validation, not 403); duplicate email.
- [x] 3b. Refresh token flow — login sets cookie → refresh succeeds and rotates → reusing an old/rotated refresh token fails → logout revokes.
- [x] 4. Auth middleware — reject missing/invalid/expired access token on a protected dummy route.
- [x] 5. Admin middleware — reject non-admin on a protected dummy route.
- [x] 6. Create event (admin) — happy path, validation, duplicate code, non-admin rejection.
- [x] 7. List events — only upcoming (incl. sold-out), pagination, empty list.
- [x] 8. Search events — one filter at a time, then combined, pagination.
- [x] 9. Update event — happy path, 404, duplicate code conflict, non-admin.
- [x] 10. Delete event — happy path (soft delete), 404, non-admin (booking/history survival to be reconfirmed once bookings exist, slice 11+).
- [x] 11. Book tickets — happy path (seats decrement, booking stored); invalid ticket count; oversell rejection; past-event rejection; concurrency test (parallel requests, no oversell) last.
- [x] 12. Add seats (admin) — happy path, validation, non-admin.
- [x] 13. My bookings — returns own only.
- [x] 14. Cancel booking — happy path (seats restored); non-owner rejection; double-cancel rejection; after-event-start rejection; concurrency test (parallel cancel, no double-credit).
- [x] 15. Frontend slices (one behaviour at a time, same rhythm): admin CRUD forms + add-seats.
  - [x] 15a. Frontend scaffolding — Vite/React/TS/Tailwind/React Router/axios/Vitest setup, feature-based folders, home page smoke test.
  - [x] 15b. Register/login forms — labelled fields, API calls, server error display, loading state, in-memory access token via AuthContext.
  - [x] 15c. Event list — token-attach interceptor, loading/success/empty/error states, wired into the app at "/".
  - [x] 15d. Search/filter — name/category/date-range filter form, searchEvents vs listEvents, Clear button.
  - [x] 15e. Booking flow — EventCard with ticket-count input, sold-out/started disabling, book/success/error/loading states.
  - [x] 15f. My bookings/cancel — BookingCard with cancel/success/error/loading states, wired into the app at "/my-bookings".
  - [x] 15g. Admin CRUD forms + add-seats — events.api create/update/delete/addSeats; AuthContext decodes the JWT payload for isAdmin (decision N); AdminEventForm (create and, via an optional `event` prop, edit); AdminEventRow with inline add-seats and delete; AdminEvents wires them together and is wired into the app at "/admin".

## Deployment

Decided (decision O): Neon (database) + Render, Docker runtime, via `server/Dockerfile` (backend)
+ Vercel (frontend) + UptimeRobot hitting `GET /api/health` to monitor uptime and keep the free-tier
Render instance from sleeping. See `docs/DEPLOYMENT.md` for the step-by-step setup and the env vars
each service needs.

## Open items to revisit if they come up
- Any additional validation rules the spec doesn't mention but surface naturally during a slice (raise before writing code, per CLAUDE.md).
