# syntax=docker/dockerfile:1

# ---- Stage 1: install dependencies (termasuk devDependencies) ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install

# ---- Stage 2: base -- source lengkap + node_modules lengkap ----
FROM node:20-alpine AS base
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# ---- Stage 3: tools -- image untuk migration & import CSV (drizzle-kit,
# tsx masih tersedia di sini). Dipakai lewat:
#   docker compose run --rm tools npm run db:generate
#   docker compose run --rm tools npm run db:migrate
#   docker compose run --rm tools npm run db:import -- ./data.csv
FROM base AS tools
CMD ["sh"]

# ---- Stage 4: builder -- compile Next.js (standalone output) ----
FROM base AS builder
# DATABASE_URL cuma dipakai runtime (query dieksekusi request-time), nilai
# dummy ini cukup supaya `next build` tidak gagal saat compile-check.
ENV DATABASE_URL="mysql://user:pass@localhost:3306/placeholder"
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- Stage 5: runner -- image runtime minimal (tanpa devDependencies) ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Hasil build "standalone": server.js + node_modules minimal yang
# benar-benar dipakai (lihat next.config.mjs -> output: "standalone")
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
