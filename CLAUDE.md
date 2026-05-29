# Helpdesk

AI-powered ticket management system. Agents receive support emails, which are auto-classified and responded to using Claude AI.

## Tech Stack

- **Client**: React 19 + TypeScript + Tailwind CSS v4 + React Router v7 + shadcn/ui + Axios + TanStack Query (Vite, port 5173)
- **Server**: Express v5 + TypeScript, running on Bun (port 3000)
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: BetterAuth (database-backed sessions)
- **AI**: Anthropic Claude API (classification, summaries, suggested replies)
- **Email**: SendGrid or Mailgun (inbound webhooks + outbound replies)
- **Deployment**: Docker + Railway/Fly.io
- **E2E Tests**: Playwright (`e2e/` workspace, separate `helpdesk_test` DB)

## Project Structure

```
helpdesk/
├── client/                   # React app (Vite)
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/ui/    # shadcn/ui components
│       ├── lib/
│       │   ├── utils.ts      # cn() utility
│       │   └── auth-client.ts
│       └── pages/
├── server/                   # Express API
│   └── src/
│       ├── index.ts
│       ├── lib/
│       │   ├── auth.ts           # BetterAuth config
│       │   ├── prisma.ts
│       │   └── validationError.ts  # shared 400 helper for safeParse failures
│       ├── middleware/
│       │   └── requireAuth.ts  # requireAuth / requireAdmin
│       └── test-seed.ts      # truncates + seeds test DB
└── e2e/                      # Playwright tests
    ├── playwright.config.ts
    ├── global-setup.ts       # migrate + seed helpdesk_test
    ├── global-teardown.ts
    ├── fixtures/index.ts
    └── .env.test
```

## Running the Project

```bash
bun run dev          # starts both client and server concurrently
bun run test:e2e     # run Playwright e2e tests
```

Client proxies all `/api/*` requests to the server — no CORS issues in dev.

## Authentication

BetterAuth handles auth on both sides.

**Server** (`server/src/lib/auth.ts`):
- Prisma adapter with PostgreSQL
- Email/password only — **sign up is disabled** (users must be seeded or created by an admin)
- Auth routes mounted at `/api/auth/*` via `toNodeHandler(auth)` — must come before `express.json()`
- User model has a custom `role` field (`agent` | `admin`); default role is `agent`, `input: false` (not user-settable)

**Client** (`client/src/lib/auth-client.ts`):
- `createAuthClient` from `better-auth/react`, pointing at `VITE_API_URL`
- Session state: `authClient.useSession()` → `{ data: session, isPending }`
- Sign in: `authClient.signIn.email({ email, password }, { onError })`

## Authorization Middleware

`server/src/middleware/requireAuth.ts` exports two middlewares:

```ts
requireAuth   // 401 if no valid session; attaches session to res.locals.session
requireAdmin  // 401 if no session, 403 if role !== 'admin'
```

Apply to routes:
```ts
import { requireAdmin } from './middleware/requireAuth'
app.use('/api/admin', requireAdmin, adminRouter)
```

## Security

- **CORS**: restricted to `TRUSTED_ORIGINS` env var (comma-separated); falls back to `CLIENT_URL`
- **Rate limiting**: sign-in endpoint limited to 10 req / 15 min — **production only** (`NODE_ENV=production`)
- **Startup validation**: server throws on missing `BETTER_AUTH_SECRET` or `DATABASE_URL`

## E2E Testing

Run tests with `bun run test:e2e` from the root. Tests live in `e2e/tests/`.

**Always use the `playwright-e2e-writer` agent to write e2e tests** — never write them inline. Invoke it after implementing any significant feature or UI flow:

```
Use the playwright-e2e-writer agent to write e2e tests for <feature>
```

The agent has full context on the test setup (test DB, fixtures, credentials, global-setup flow). See `e2e/playwright.config.ts` for config — do not recreate or modify it without reading it first.

## Env Vars

```
# server/.env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
CLIENT_URL=http://localhost:5173        # also used as CORS origin fallback
TRUSTED_ORIGINS=                        # optional, comma-separated, overrides CLIENT_URL
PORT=3000
ADMIN_EMAIL=
ADMIN_PASSWORD=

# client/.env
VITE_API_URL=http://localhost:3000

# e2e/.env.test
DATABASE_URL_TEST=postgresql://...helpdesk_test
TEST_ADMIN_EMAIL=admin@test.local
TEST_ADMIN_PASSWORD=test-admin-password
```

## UI Components (shadcn/ui)

- Install components with `npx shadcn@4.6.0 add <component>` from `client/`
- Use version **4.6.0** — later versions have a known init bug
- Components use `@base-ui/react` primitives (not Radix UI)
- Path alias: `@/*` → `src/*`
- Theme tokens: `bg-background`, `text-foreground`, `text-destructive`, etc. — never hard-code colors

## Package Management

Use **bun** (not npm) for all installs:

```bash
bun add <package>
bun add -d <package>
```

## Documentation

Always use **context7** to fetch up-to-date documentation before implementing anything with an external library or framework. Never rely on training data alone for API shapes, config options, or version-specific behaviour.

```
# Resolve a library ID first, then query docs
mcp__context7__resolve-library-id → mcp__context7__query-docs
```

Key library IDs:
- Bun: `/oven-sh/bun`
- Express: `/websites/expressjs_en_5`
- React: `/reactjs/react.dev`
- shadcn/ui: `/shadcn-ui/ui`
- Playwright: resolve via `mcp__context7__resolve-library-id`
- Prisma: resolve via `mcp__context7__resolve-library-id`
- React Router: resolve via `mcp__context7__resolve-library-id`
- BetterAuth: resolve via `mcp__context7__resolve-library-id`

## Data Fetching (Client)

- Use **Axios** for all HTTP requests — never `fetch`
- Use **TanStack Query** (`useQuery`, `useMutation`) for all server state — never `useEffect` + `useState` for fetching
- Authenticated requests to the API need `{ withCredentials: true }` on the axios call
- `QueryClient` is initialized in `main.tsx`; query keys follow `['resource']` or `['scope', 'resource']` conventions

## Shared Schemas (`core` package)

The `core/` workspace package (`@helpdesk/core`) holds Zod schemas shared between client and server.

- **Always define Zod schemas in `core/src/schemas/`** and export them from `core/src/index.ts`
- Import them in both the server route and the client form — never duplicate a schema
- The inferred TypeScript type (`z.infer<typeof schema>`) is exported alongside the schema and used on both sides

```
core/src/schemas/user.ts   ← schema + exported type
core/src/index.ts          ← re-exports everything
server/src/routes/users.ts ← imports schema, uses safeParse
client/src/pages/UsersPage.tsx ← imports schema + type, uses zodResolver
```

## Validation

- **Server**: use Zod schemas from `@helpdesk/core`. Parse with `schema.safeParse(req.body)` and return the first issue message on failure. Put normalization (`.trim()`, `.toLowerCase()`, etc.) in the schema so `result.data` is ready to use directly.
- **Client**: use Zod schemas from `@helpdesk/core` with **react-hook-form** (`zodResolver`) — no need to redeclare validation rules.

For the 400 error response, use the shared helper — never inline the pattern:

```ts
import { validationError } from '../lib/validationError'

const result = schema.safeParse(req.body)
if (!result.success) return validationError(res, result)
```

## Conventions

- All routes are prefixed `/api/` on the server
- Server port: `process.env.PORT ?? 3000`
- TypeScript strict mode on both client and server
- No comments unless the WHY is non-obvious
