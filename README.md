# Volt EV — Let's Ride The Future

Full-stack EV industry website: minimal white/black landing page matching the
reference design ("LET'S RIDE THE FUTURE.", spec cards, 01 carousel), a real
models catalogue, authenticated test-ride booking, and an admin console.

## Live deployment

- **Web:** https://volt-ev-web.vercel.app
- **API health:** https://volt-ev-api.vercel.app/api/health
- **GitHub:** https://github.com/Ansh-vibe/volt-ev-industry-website
- **Database:** Neon PostgreSQL (Vercel Marketplace); migrations + seed run
  during the API project's Vercel build (`backend/vercel.json`).

## Stack

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS (repo root)
- **Backend:** Express + TypeScript REST API in `backend/`
- **Database:** PostgreSQL via Prisma ORM with real migrations
- **Auth/security:** Zod validation, bcryptjs password hashing, JWT bearer
  auth, USER/ADMIN roles re-read from DB per request, Helmet, CORS allowlist,
  auth rate limiting, centralized error envelope

## Features

- Landing: hero with model carousel, live spec cards (105 lbs / 26 mph /
  38 miles / 89 Nm / 22% slope / 2x hydraulic disc brakes for the flagship),
  models section, features, gallery, FAQ, footer
- Models catalogue from the API with search, category and max-price filters,
  sorting; model detail pages with full specs
- Register / login; registration cannot self-assign ADMIN
- Test-ride booking (authenticated): date, time slot, city, phone; no past
  dates, max 90 days ahead, one active booking per user per model per day
  (enforced inside a transaction with a row lock)
- My Rides: list + cancel (owner only, upcoming only)
- Admin console: model create/edit/delete (delete blocked when bookings
  exist), all bookings, booking status updates
- Seed: 4 EV models with specs and INR prices; admin provisioned from
  `ADMIN_EMAIL` / `ADMIN_PASSWORD` env in the seed
- No fake payment anywhere

## Local setup

```bash
# Backend
cd backend
cp .env.example .env   # set DATABASE_URL, JWT_SECRET, CORS_ORIGINS, ADMIN_*
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev            # http://localhost:4000

# Frontend (repo root)
cp .env.example .env.local
npm install
npm run dev            # http://localhost:3000
```

## Environment variables

Frontend: `NEXT_PUBLIC_API_URL` (API origin).

Backend: `DATABASE_URL`, `JWT_SECRET` (≥32 chars), `JWT_EXPIRES_IN`,
`CORS_ORIGINS` (comma-separated origins, no wildcard), `PORT`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD` (seed only). On Vercel + Supabase,
`POSTGRES_URL_NON_POOLING` / `POSTGRES_PRISMA_URL` are mapped to
`DATABASE_URL` in `backend/api/index.ts`.

## API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health`, `/api/ready` | — | Health / DB readiness |
| POST | `/api/auth/register` | — | Register (name, email, password) |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/models?q&category&maxPrice&minRange&sort&order&page&pageSize` | — | Search models |
| GET | `/api/models/:id` | — | Model detail |
| POST | `/api/models` | Admin | Create model |
| PUT | `/api/models/:id` | Admin | Update model |
| DELETE | `/api/models/:id` | Admin | Delete model (blocked if bookings exist) |
| POST | `/api/models/:id/test-ride` | User | Book a test ride |
| GET | `/api/bookings/me` | User | My test rides |
| POST | `/api/bookings/:id/cancel` | User | Cancel own booking |
| GET | `/api/admin/models` | Admin | All models incl. inactive |
| GET | `/api/admin/bookings?status=` | Admin | All bookings |
| PATCH | `/api/admin/bookings/:id/status` | Admin | Update booking status |

## Tests

```bash
cd backend && npm run lint && npm run typecheck && npm run build && npm run test:unit
npm run lint && npm run typecheck && npm test && npm run build   # frontend, repo root
```

CI (`.github/workflows/ci.yml`) runs frontend and backend checks plus a
production dependency audit. Note: pushing the workflow file may require the
GitHub web upload route if the API token lacks workflow scope.
