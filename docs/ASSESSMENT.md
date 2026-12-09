# Assessment coverage and implementation notes

| Assessment area | Implementation |
|---|---|
| 01 Frontend | Next.js search, property details, booking and traveler itinerary |
| 02 Booking APIs | Search, availability, hold, payment, cancellation and itinerary routes |
| 03 Reservation database | PostgreSQL models for users, properties, rooms, nightly inventory, bookings and payments |
| 04 Security | JWT authentication, role middleware, rate limiting, ownership checks, validation and Helmet |
| 05 Pricing | FastAPI decimal pricing with discounts and tax |
| 06 Search | FastAPI destination/price/rating filtering and property ranking |
| 07 Reservation consistency | Serializable transactions, row locks, idempotency and inventory restoration |
| 08 Integrations | Sandbox payment adapter; external maps, emails and live hotel APIs are not connected |
| 09 Containers | Docker Compose for PostgreSQL and Redis |
| 10 Git collaboration | GitHub repository with commit history |
| 11 CI/CD | GitHub Actions for pricing tests, Prisma generation, API tests and frontend/API builds |
| 12 Testing | Date validation and pricing behavior test coverage |
| 13 API documentation | FastAPI OpenAPI docs; Express routes documented in README |
| 14 Deployment | Vercel frontend and Render API/pricing services; Neon connection required |
| 15 Incident simulation | Sandbox payment failure, hold expiry and reservation recovery paths |

## Booking consistency rules

A hold is inventory reservation, not a confirmed booking. Each night in the selected stay is locked and decremented in one database transaction. If any night has insufficient availability or lacks an inventory record, no booking is created. Payment success changes the booking to confirmed. Payment failure, hold expiry or cancellation restores the reserved rooms transactionally. Payment requests are idempotent.

## Scope and limitations

- Payments are simulated; no real money or payment gateway is involved.
- Property and nightly rate data is synthetic seed data.
- Property-manager authorization is role-level only; add manager-to-property ownership mapping before multi-tenant production use.
- Redis is included in local infrastructure but booking consistency does not rely on cache.
- Hold expiry is exposed through an admin maintenance endpoint; production should schedule it with a secure cron/worker.
