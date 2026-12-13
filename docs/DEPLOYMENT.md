# Deployment

Neon (database) + Render, Docker runtime (backend) + Vercel (frontend) + UptimeRobot (keep-alive
and uptime monitoring). See decision O in `docs/DECISIONS.md` for why.

This is a manual, dashboard-driven setup across three third-party services plus UptimeRobot - none
of it can be scripted from here. The steps below are what to click/enter; the Docker image itself
was built and run locally against a real Postgres as part of building it (see the `feat: add
Dockerfile for Render deployment` commit), so that part is verified, but the actual Render/Vercel/
Neon/UptimeRobot dashboards are not.

## 1. Neon (database)

1. Create a Neon project (any region).
2. Copy its connection string (includes `?sslmode=require`). This becomes `DATABASE_URL` on Render.
3. Nothing else to do here - the Docker container runs `prisma migrate deploy` on every boot (see
   `server/Dockerfile`'s `CMD`), so migrations apply themselves against Neon on first deploy.

## 2. Render (backend)

Create a **Web Service** from this repo.

- **Root Directory**: `server` (this is a monorepo - Render needs to know `Dockerfile` lives in
  `server/`, not the repo root).
- **Runtime**: Docker (it will pick up `server/Dockerfile` automatically once the root directory
  is set).
- **Health Check Path**: `/api/health`.
- **Environment variables**:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | the Neon connection string from step 1 |
| `JWT_ACCESS_SECRET` | a long random string (e.g. `openssl rand -hex 32`) |
| `JWT_REFRESH_SECRET` | a different long random string |
| `ADMIN_SIGNUP_SECRET` | a third long random string - only people who know this can register as admin |
| `CORS_ORIGIN` | the Vercel production URL from step 3, e.g. `https://your-app.vercel.app` (comma-separate if you need more than one, e.g. to also allow a Vercel preview URL) |

Render sets `PORT` itself; the app already reads it from the environment, so don't set it manually.

`DATABASE_URL_TEST` is not needed here - it's only read when `NODE_ENV=test`, which Render never is.

Once deployed, note the service's URL (`https://<your-service>.onrender.com`) - it's needed by
Vercel and UptimeRobot below.

## 3. Vercel (frontend)

Create a project from this repo.

- **Root Directory**: `client`.
- **Framework Preset**: Vite (should auto-detect; build command `npm run build`, output `dist`).
- **Environment variable**:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://<your-service>.onrender.com/api` |

Redeploy after setting it (Vite inlines env vars at build time, so it won't take effect on an
already-built deployment).

## 4. UptimeRobot (monitoring + keep-alive)

Render's free tier spins a Web Service down after ~15 minutes with no inbound traffic, and the
next request then pays a slow "cold start." A monitor that pings it well inside that window keeps
it warm and doubles as outage alerting.

1. Sign up / log in at uptimerobot.com.
2. **Add New Monitor** → Monitor Type: `HTTP(s)`.
3. URL: `https://<your-service>.onrender.com/api/health`.
4. Monitoring Interval: `5 minutes` (the free plan's minimum, and comfortably inside Render's
   15-minute idle window).
5. Add an alert contact (email is enough) so you actually hear about a real outage, not just the
   keep-alive pings.

## Order to actually do this in

Neon → Render (needs the Neon URL) → Vercel (needs the Render URL) → go back to Render and set
`CORS_ORIGIN` to the real Vercel URL (it won't accept requests from the frontend until you do) →
UptimeRobot (needs the Render URL).
