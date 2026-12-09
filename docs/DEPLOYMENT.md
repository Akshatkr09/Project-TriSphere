# Deployment checklist

1. Create PostgreSQL in Neon and copy its connection string into Render as DATABASE_URL.
2. The connected Neon integration currently rejects authentication; reconnect it or configure the URL manually in the Neon/Render dashboards.
3. Create a Render Blueprint using render.yaml and review its resource plan before approval.
4. Set WEB_ORIGIN to the exact Vercel URL and NEXT_PUBLIC_API_URL to the Render API URL plus /api/v1.
5. Run Prisma migrations: npx prisma migrate deploy --schema apps/api/prisma/schema.prisma. Seed synthetic demo data only when appropriate.
6. Set strong secrets outside GitHub. Do not expose database access publicly.
7. Verify health, property search, login, availability, holds, sandbox payment success/failure, cancellation, and FastAPI health.
8. Confirm backups, restore validation, HTTPS and logs before calling the service production-ready.
