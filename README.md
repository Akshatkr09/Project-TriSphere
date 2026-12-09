# TripSphere

**A full-stack travel reservation demo** for discovering properties, checking nightly inventory, holding rooms and completing a sandbox booking.

[![CI](https://github.com/Akshatkr09/Project-TriSphere/actions/workflows/ci.yml/badge.svg)](https://github.com/Akshatkr09/Project-TriSphere/actions)

## Live application

- **Web app:** https://trisphere-web.vercel.app
- **API health:** https://trisphere-api-final.onrender.com/health
- **Pricing API docs:** https://trisphere-pricing-final.onrender.com/docs

The web app is deployed on Vercel, while the Express API and FastAPI pricing service run on Render. The API is connected to Neon PostgreSQL; its startup command applies Prisma migrations and seeds the synthetic demo accounts, properties and 900 nightly-inventory rows. Payments are simulated only.

## Features

- Explore the public booking homepage and browse featured properties without signing in.
- Search by destination, carry travel dates and guest counts into property details, and compare room options.
- Create a traveler account or sign in only when proceeding to checkout.
- Night-by-night availability lookup from PostgreSQL inventory before checkout.
- Atomic room holds with expiry and idempotency protection.
- Sandbox payment success/failure, confirmation, cancellation and refund-state handling.
- JWT sign-in and role-protected manager/admin endpoints.
- Decimal-based pricing and property ranking service using FastAPI.
- Seeded synthetic properties and role-based demo users.

## Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js 15, React, TypeScript, Tailwind | Search, property detail, checkout, trip dashboard |
| Core API | Node.js, Express, Prisma | Identity, availability, booking lifecycle, access control |
| Database | PostgreSQL (Neon compatible) | Users, properties, inventory, bookings and payments |
| Pricing | Python, FastAPI, Pydantic | Decimal pricing, filtering and ranking |
| Local services | Docker Compose | PostgreSQL and Redis |
| CI | GitHub Actions | Python tests, Prisma generation, TypeScript builds |

## Local development

Requirements: Node.js 20+, Python 3.11+, and Docker.

1. Copy `.env.example` to `.env` and set a strong `JWT_ACCESS_SECRET` and `DATABASE_URL`.
2. Start local infrastructure: `docker compose up -d db redis`.
3. Install Node dependencies: `npm install`.
4. Generate Prisma Client: `npm run db:generate`.
5. Apply migrations: `npm run db:migrate`.
6. Seed demo data: `npm run db:seed`.
7. Start all three apps: `npm run dev`.

- Web: http://localhost:3000
- Express API: http://localhost:4000 (health: `/health`; routes: `/api/v1`)
- Pricing API: http://localhost:8000 (OpenAPI: `/docs`)

## Typical traveler journey

1. Open the homepage and browse stays or search for a destination.
2. Open a property, select a room, dates and guest count, then check availability.
3. Sign in or create an account when continuing to checkout; the selected booking details are preserved.
4. Enter lead guest details and complete the sandbox payment.
5. View the confirmed reservation under **My trips**. Browsing remains available after sign-in.

## Demo logins

All three accounts are created by the seed script with the same demo password `TripSphere@123`. These credentials are strictly for evaluation/local use; change them before any publicly accessible deployment.

| Role | Email |
|---|---|
| Traveler | traveler@trisphere.demo |
| Property manager | manager@trisphere.demo |
| Administrator | admin@trisphere.demo |

## Booking consistency

- Each inventory row represents one room type on one calendar date.
- Holds lock all selected nightly inventory rows inside a serializable transaction.
- Every night must be configured and have enough rooms before a booking is created.
- Successful sandbox payment confirms the booking without restoring inventory.
- Failed payment, expired holds and cancellation restore held inventory transactionally.
- Payment and hold requests require idempotency keys.

Payments are simulated. No payment gateway, real charge, hotel channel manager, mail provider or external booking partner is connected.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/properties` | Public |
| GET | `/api/v1/properties/:slug` | Public |
| GET | `/api/v1/availability` | Public |
| POST | `/api/v1/bookings/holds` | Traveler |
| POST | `/api/v1/bookings/:id/pay` | Booking owner |
| POST | `/api/v1/bookings/:id/cancel` | Booking owner |
| GET | `/api/v1/bookings/me` | Traveler |
| GET | `/api/v1/manager/overview` | Manager, support or admin |
| POST | `/api/v1/maintenance/expire-holds` | Admin |

## Assessment and documentation

- `docs/ASSESSMENT.md` — assessment coverage and scope notes.
- `docs/DEMO.md` — demo accounts.
- `docs/DEPLOYMENT.md` — cloud deployment checklist.
- FastAPI OpenAPI docs at `/docs` when pricing service is running.

## Security and demo scope

Use synthetic traveler data only. Configure strong environment secrets outside source control. The seeded demo accounts are not production identities. The payment integration is a deterministic sandbox adapter rather than a real processor. Before using this project for real reservations, add provider-grade payment authentication, user session hardening, manager-to-property authorization, persistent background hold expiry, observability, backup/restore testing and a verified production security review.
