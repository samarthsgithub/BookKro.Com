# Test report

Generated on 13 December 2026 from `main`. These files are the raw console output, with local machine paths replaced by `<repo>`.

| Suite | Tool | Result | Coverage (statements / branches / functions / lines) | Raw output |
|---|---|---|---|---|
| Server unit + integration | Jest + Supertest, real Postgres | **95 / 95 passed** (19 suites) | 98.04% / 90.00% / 100% / 98.01% | [server.txt](server.txt) |
| Client unit + component | Vitest + Testing Library + jsdom | **123 / 123 passed** (18 files) | 95.73% / 93.57% / 95.74% / 95.91% | [client-unit.txt](client-unit.txt) |
| End-to-end | Playwright in real Chrome (desktop 1366px + mobile 390px) | **4 / 4 passed** | n/a | [e2e.txt](e2e.txt) |

The `console.error ◇ injected env` lines in `server.txt` are dotenv's startup banner. They are noise, not failures.

## Reproduce

```bash
# server (needs the Docker Postgres from the root README)
cd server && npm run db:migrate:test && npx jest --coverage

# client
cd client && npm run test:coverage

# end-to-end (needs a running backend + frontend; see client/e2e/README.md)
cd client && npm run test:e2e
```

## What the end-to-end journey covers

1. An admin signs in and publishes an event through the admin form.
2. A new visitor opens the site, signs up (and is logged in automatically), searches for the event and books 2 tickets.
3. They reload My Bookings: the booking survives the reload because the session is restored from the refresh cookie.
4. They cancel it and log out.
5. An unknown URL shows the not-found page.

The journey runs at both viewport sizes.
