# TripSphere

Travel search, room inventory and reservation platform for the TripSphere technical assessment.

## Stack
- Next.js App Router, TypeScript and Tailwind CSS
- Express REST API + Prisma ORM
- PostgreSQL (Neon for hosted database)
- FastAPI for deterministic pricing and property ranking

Express owns authoritative booking, payment and inventory state. FastAPI provides stateless pricing/search calculations only.

## Core workflow
Property search → room/date availability → expiring inventory hold → sandbox payment → confirmation → itinerary/cancellation.

Inventory decrements for every reserved night inside a serializable database transaction with row locks. Payment failure and cancellation restore inventory in the same transaction. Idempotency keys protect hold and payment requests.

## Local setup
1. Install Node.js 20+, Python 3.11+ and Docker.
2. Copy `.env.example` to `.env`; set database URL and JWT secrets.
3. Run `docker compose up -d db redis`.
4. Run `npm install`.
5. Run `npm run db:generate && npm run db:migrate && npm run db:seed`.
6. Run `npm run dev`.

Web: http://localhost:3000 · API: http://localhost:4000/api/v1 · API health: http://localhost:4000/health · Pricing: http://localhost:8000/docs

## Important notes
Payments use an explicit sandbox adapter; no real charge is made. Property and inventory seed data is synthetic. Do not use real traveler information. See `docs/ASSESSMENT.md` for the implementation map and limitations.
