# MechOS

Workshop management system for car and bike workshops.

**Phase 01** provides the foundation: authentication, database, application layout and light and dark themes. **Phase 02** adds the data-driven dashboard and completes workshop settings. **Phase 03** adds customer and vehicle management. **Phase 04** adds appointments, vehicle check-in and job cards. The other business modules (estimates, inventory, billing and so on) are navigation placeholders for later phases.

## Stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, shadcn/ui, React Router 8, TanStack Query, React Hook Form, Zod |
| Backend | NestJS 12 (ESM), TypeScript, REST, Prisma 7 |
| Database | PostgreSQL on Neon |

Requires Node.js 22.12+ or 24+.

## Structure

```
backend/
  prisma/              schema.prisma and migrations
  prisma.config.ts     Prisma CLI configuration
  scripts/             one-off administration scripts
  src/
    auth/              setup, login, refresh, logout, tokens, password hashing
    users/             own profile and password
    workshop/          workshop profile
    dashboard/         summary, revenue, activity, appointments, job cards
    customers/         customer records, search, activity
    vehicles/          vehicle records, search, service history
    appointments/      bookings and calendar
    job-cards/         check-in, job cards, inspection template, status workflow
    health/            database health check
    common/            guards, decorators, error filter, validation
    config/            environment validation
    prisma/            database service
frontend/
  src/
    features/          auth, theme, workshop, account, dashboard, customers, vehicles, appointments, job cards
    layouts/           app shell (sidebar, top bar) and sign-in layout
    pages/             route components
    components/        ui (shadcn), forms, feedback states, brand
    config/            API base URL and navigation
    lib/               API client, query client, validation
```

The two apps are independent: each has its own dependencies, config and `.env`.

## Setup

### 1. Backend environment

Copy `backend/.env.example` to `backend/.env` and fill it in.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon connection string used by the API (pooled host) |
| `DIRECT_URL` | no | Direct host (without `-pooler`) used by migrations; falls back to `DATABASE_URL` |
| `JWT_ACCESS_SECRET` | yes | At least 32 random characters |
| `CORS_ORIGINS` | no | Allowed frontend origins, comma separated. Default `http://localhost:5173` |
| `PORT` | no | Default `3000` |
| `WORKSHOP_TIMEZONE` | no | Time zone for "today", "this week" and "this month". Default `Asia/Kolkata` |
| `NODE_ENV` | no | `production` turns on the `Secure` cookie flag |
| `JWT_ACCESS_TTL` | no | Seconds, default `900` |
| `REFRESH_TOKEN_TTL_DAYS` | no | Default `7` |
| `COOKIE_SAME_SITE` | no | `strict` (default), `lax` or `none` |
| `TRUST_PROXY` | no | Number of reverse proxies in front of the API. Set it behind a proxy so rate limits apply per client |

Generate a secret:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 2. Frontend environment (optional)

The defaults work for local development. To change them, copy `frontend/.env.example` to `frontend/.env`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL used by the browser. Default `/api/v1` |
| `API_PROXY_TARGET` | Where the Vite server forwards `/api`. Default `http://localhost:3000` |

Anything prefixed `VITE_` is public. Never put secrets there.

### 3. Install, migrate, run

```sh
cd backend
npm install
npm run prisma:deploy      # apply migrations
npm run start:dev          # http://localhost:3000/api/v1
```

In a second terminal:

```sh
cd frontend
npm install
npm run dev                # http://localhost:5173
```

Open the app as `http://localhost:5173`. A different address (for example `127.0.0.1` or a LAN IP) must also be listed in `CORS_ORIGINS`.

## Database migrations

| Command (in `backend/`) | Use |
| --- | --- |
| `npm run prisma:deploy` | Apply existing migrations (safe for production) |
| `npm run prisma:migrate` | After editing `schema.prisma`: create and apply a new migration. Use a development database, as Prisma may offer to reset it |
| `npm run prisma:status` | Show which migrations are applied |

## Initial administrator

While the database has no users, the app redirects to `/setup`. It collects the owner's name, login email and password, then the workshop details, and signs you in with the `OWNER` role. The database allows only one workshop, so setup cannot run a second time.

**Complete setup before the app is reachable by others.** Whoever submits the form first becomes the owner.

## Authentication

- Passwords are hashed with Argon2id.
- The access token (15 minutes) is held in browser memory only.
- The refresh token is an `httpOnly` cookie, stored in the database as a SHA-256 hash, and replaced on every use. Reusing an old one signs the user out everywhere.
- Every API route requires a token unless marked `@Public()`. Use `@Roles(...)` to restrict by role.
- Sign-in, setup and password change are rate limited.

A native mobile client can use the same API: send `X-Client-Type: mobile` on login or setup to receive the refresh token in the response body, then send it in the body to `/auth/refresh` and `/auth/logout`.

## API

All routes are under `/api/v1`.

| Method | Path | Access |
| --- | --- | --- |
| GET | `/health` | public |
| GET | `/auth/setup-status` | public |
| POST | `/auth/setup` | public, once |
| POST | `/auth/login`, `/auth/refresh`, `/auth/logout` | public |
| GET | `/auth/me` | signed in |
| PATCH | `/users/me` | signed in |
| POST | `/users/me/password` | signed in |
| GET | `/workshop` | signed in |
| PUT | `/workshop` | owner, admin |
| GET | `/dashboard/summary` | signed in |
| GET | `/dashboard/revenue?range=daily\|weekly\|monthly` | signed in |
| GET | `/dashboard/activity?limit=1..20` | signed in |
| GET | `/dashboard/upcoming-appointments?limit=1..20` | signed in |
| GET | `/dashboard/recent-job-cards?limit=1..20` | signed in |
| GET | `/customers`, `/customers/:id`, `/customers/:id/activity` | signed in |
| POST, PUT | `/customers`, `/customers/:id` | owner, admin, service advisor |
| PATCH | `/customers/:id/status` | owner, admin, service advisor |
| DELETE | `/customers/:id` | owner, admin (only without vehicles) |
| GET | `/vehicles`, `/vehicles/:id`, `/vehicles/:id/service-history` | signed in |
| POST, PUT | `/vehicles`, `/vehicles/:id` | owner, admin, service advisor |
| PATCH | `/vehicles/:id/status` | owner, admin, service advisor |
| GET | `/staff?type=advisor\|mechanic` | signed in |
| GET | `/appointments`, `/appointments/calendar?from&to`, `/appointments/:id` | signed in |
| POST, PUT | `/appointments`, `/appointments/:id` | owner, admin, service advisor |
| PATCH | `/appointments/:id/status` | owner, admin, service advisor |
| GET | `/job-cards`, `/job-cards/board`, `/job-cards/:id` | signed in |
| GET | `/job-cards/inspection-template?category=CAR\|BIKE` | signed in |
| POST | `/job-cards/check-in` | owner, admin, service advisor |
| PATCH | `/job-cards/:id`, `/job-cards/:id/status` | owner, admin, service advisor |
| PUT | `/job-cards/:id/complaints`, `/inspection`, `/accessories`, `/mechanics` | owner, admin, service advisor |

List routes accept `page`, `pageSize` (up to 100), `search`, `status`, `sortBy` and `sortOrder`. Vehicles also accept `category`, `fuelType` and `customerId`; appointments accept `serviceCategory`, `from` and `to`; job cards accept `mechanicId`, `from` and `to`.

The database needs the `pg_trgm` extension (available on Neon); the migration enables it.

## Appointments and job cards

1. **Book** under Appointments. A vehicle is optional at this stage.
2. **Check in** from the booking, or from Job Cards for a walk-in. This records the odometer, condition, complaints, checklist and items received, and opens a job card (`JC-000001`). A vehicle can have only one unfinished job card.
3. **Work the job**: assign mechanics and move it through its statuses. A job on hold resumes where it stopped. Completed and cancelled job cards are read only.
4. **Print** an A4 sheet for the customer to sign. Internal notes are never printed.

Inspection items are defined in `backend/src/job-cards/inspection-template.ts`.

## Mechanics and advisors

Until staff management exists, add records from the command line. They can be assigned to jobs but cannot sign in.

```sh
cd backend
npm run staff:add -- "Name" name@example.com MECHANIC          # or SERVICE_ADVISOR
```

## Dashboard data

Appointment and job card figures are live. Payment tables do not exist yet, so revenue and pending payments are zero and marked `available: false`. The payments module supplies them through `backend/src/dashboard/dashboard-data.source.ts`. Money is returned as integer paise. Revenue counts received payments only.

## Production notes

Run `npm run build` in each app, start the API with `npm start`, and serve `frontend/dist` as static files with a fallback to `index.html`. Serving both from one domain over HTTPS, with `/api` proxied to the backend, keeps the default cookie settings valid.

## Not yet included

- Estimates, inventory, purchases, invoicing, payments and GST
- Vehicle photographs (there is no file storage yet)
- Staff account management (only the owner account can sign in)
- Forgotten-password recovery
- Notifications
- Automated test suite
