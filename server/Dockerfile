# Debian-based (not alpine): Prisma's prebuilt query engines target glibc,
# which avoids the extra musl/openssl compatibility issues alpine can need.

FROM node:20-slim AS builder
WORKDIR /app

# Without this, Prisma can't detect the libssl version and silently
# defaults to one that may not match the engine binary it fetches.
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Generates the Prisma client's TS source *and* the native query engine for
# this container's platform - running it here (not copying from the host)
# is what makes the binary match Linux instead of whatever the host OS is.
# prisma.config.ts requires DATABASE_URL to be set just to load, even though
# `generate` itself never connects to a database - a placeholder is enough.
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" npx prisma generate
RUN npm run build

FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist/src ./dist/src
COPY --from=builder /app/dist/generated ./dist/generated
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

EXPOSE 4000

# Applies any pending migrations before serving traffic. Safe to run on every
# boot (it only applies what's pending) and fine for a single free-tier
# instance; a multi-instance deploy would want this as a separate release step.
CMD ["sh", "-c", "npm run db:migrate:deploy && npm run start"]
