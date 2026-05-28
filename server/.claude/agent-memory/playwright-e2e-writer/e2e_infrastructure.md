---
name: e2e_infrastructure
description: E2E test directory layout, Playwright config, global-setup/teardown, test database, and auth storage state path
metadata:
  type: project
---

Test suite lives at `helpdesk/e2e/` (a separate package from client/server).

**Key paths:**
- Config: `e2e/playwright.config.ts`
- Fixtures: `e2e/fixtures/index.ts` — import `test` and `expect` from here, never from `@playwright/test` directly
- Tests: `e2e/tests/*.spec.ts`
- Env vars: `e2e/.env.test` (loaded by config via dotenv)
- Auth state: `e2e/.auth/admin.json` (gitignored, created lazily by `authenticatedPage` fixture)

**Config details:**
- `workers: 1`, `fullyParallel: false` — all tests run serially
- `baseURL: http://localhost:5173`
- Two webServers: server (`http://localhost:3000/api/health`) and client (`http://localhost:5173`)
- Server started with `bun run start` from `../server`, injecting `DATABASE_URL` from env
- `globalSetup` runs `prisma migrate deploy` then `bun run test:seed` against `helpdesk_test` DB

**Test database:**
- `DATABASE_URL_TEST=postgresql://postgres:RodiAdmin123@localhost:5432/helpdesk_test`
- Must be created manually: `createdb helpdesk_test`
- Seeded fresh on each run; teardown is intentionally a no-op (data left for debugging)

**Test credentials (seeded):**
- Admin: `admin@test.local` / `test-admin-password`
- Available as `process.env.TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD`

**Why:** Serial workers avoid shared-DB race conditions; separate DB avoids polluting development data.
**How to apply:** Always keep tests serially ordered and use the test DB env vars, not dev DB.
