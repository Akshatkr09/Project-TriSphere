# Deployment checklist

## Vercel (Next.js)
- Connect `Akshatkr09/Project-TriSphere` and set the project root directory to `apps/web`.
- Framework: Next.js. Install command: `cd ../.. && npm install`.
- Build command: `cd ../.. && npm install && npm --workspace @trisphere/web run build`.
- Set `NEXT_PUBLIC_API_URL=https://trisphere-api.onrender.com/api/v1` for Production and Preview.
- The monorepo source-files-outside-root option must be enabled if the Vercel project is rooted at `apps/web`.

## Render API
- Create a free Node web service for this repository.
- Build: `npm install && npm run db:generate && npm --workspace @trisphere/api run build`.
- Start: `npm --workspace @trisphere/api run start`.
- Health check: `/health`.
- Add `DATABASE_URL`, `JWT_ACCESS_SECRET`, `WEB_ORIGIN`, and `HOLD_TTL_MINUTES=10`.
- Run Prisma migration deploy and seed once a valid database connection is available.

## Render pricing
- Create a free Python web service from the same repository.
- Build: `pip install -r services/pricing/requirements.txt`.
- Start: `cd services/pricing && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Health check: `/health`.

## Neon
Create a PostgreSQL project in a supported region and copy the pooled or direct connection string (include `?sslmode=require`) into Render's `DATABASE_URL`. Never commit the connection string. At present the Neon integration did not return an existing TripSphere project; create/authorize one before continuing.

## Release verification
1. Confirm API health and pricing health.
2. Confirm seeded properties load on the UI.
3. Sign in as traveler, create a room hold and complete the sandbox success path.
4. Verify the booking appears under Trips.
5. Test sandbox payment failure, hold expiry and cancellation; verify inventory is restored.
6. Confirm CI passes and inspect hosting logs before presenting the project.

The configured Render resources use free plans. No paid resource should be approved without a separate decision.
