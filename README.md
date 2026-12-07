# Rent & Sell Tools

Sale-only first delivery for a tools e-commerce app (rent/maintenance deferred). Monorepo with NestJS API, React web, and shared TypeScript contracts.

## Prerequisites

- Node.js >= 20 (tested with Node 22) and npm >= 10
- Docker Desktop (for local PostgreSQL)

## Project layout

```
apps/
  api/       NestJS 11 + Prisma 6 (REST API, /api prefix)
  web/       React + Vite + TypeScript + Tailwind (SPA)
packages/
  shared/    Shared TypeScript types/enums consumed by api and web
docker-compose.yml  Postgres 16 (local dev)
```

## Setup

```bash
npm install
```

## Database

Start Postgres (Docker daemon must be running):

```bash
npm run db:up
```

Apply the initial migration (creates tables):

```bash
npm run db:migrate
```

If you only need to (re)generate the Prisma client:

```bash
npm run prisma:generate --workspace @rat/api
```

## Run

API (http://localhost:3000/api):

```bash
npm run dev:api
```

Web (http://localhost:5173, proxies /api to the API):

```bash
npm run dev:web
```

## Build

```bash
npm run build
```

## Notes

- Sale-only scope: products, cart, orders. Rental/maintenance are not implemented yet.
- Copy `apps/api/.env.example` to `apps/api/.env` if you need to customize DB/PORT (a default `.env` is included for local dev).
- The `Product.attributes` JSON field is intended for GIN-indexed advanced search; see the schema comment if the GIN index required a raw-SQL migration.
