# End-to-end tests

`npm run test:e2e` drives the real app in Google Chrome (desktop and phone viewports) through the
main journeys: admin creates an event, a visitor signs up, filters, books, reloads, and cancels.

They need a running backend + frontend with the demo seed loaded. Use a throwaway database: the
tests create events, users and bookings.

```bash
# 1. a separate database (the compose Postgres from the repo root)
docker exec incubyteassignment-postgres-1 psql -U ticketing -d ticketing -c "CREATE DATABASE ticketing_e2e"

# 2. backend on :4002 against it, seeded
cd server
export DATABASE_URL=postgresql://ticketing:ticketing@localhost:5434/ticketing_e2e
export JWT_ACCESS_SECRET=e2e-access JWT_REFRESH_SECRET=e2e-refresh ADMIN_SIGNUP_SECRET=e2e-admin
npx prisma migrate deploy && npm run db:seed
PORT=4002 CORS_ORIGIN=http://localhost:5174 npm run dev

# 3. frontend on :5174 pointing at it (another terminal)
cd client && VITE_API_URL=http://localhost:4002/api npx vite --port 5174

# 4. run
cd client && npm run test:e2e
```

Admin credentials default to the seed's demo admin; override with `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`.
