# Helpdesk

AI-powered ticket management system. Agents receive support emails, which are auto-classified and responded to using Claude AI.

## Tech Stack

- **Client**: React 19 + TypeScript + Tailwind CSS v4 + React Router v7 + shadcn/ui (Vite, port 5173)
- **Server**: Express v5 + TypeScript, running on Bun (port 3000)
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: BetterAuth (database-backed sessions)
- **AI**: Anthropic Claude API (classification, summaries, suggested replies)
- **Email**: SendGrid or Mailgun (inbound webhooks + outbound replies)
- **Deployment**: Docker + Railway/Fly.io

## Project Structure

```
helpdesk/
├── client/         # React app (Vite)
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/ui/   # shadcn/ui components
│       ├── lib/
│       │   ├── utils.ts     # cn() utility
│       │   └── auth-client.ts
│       └── pages/
└── server/         # Express API
    └── src/
        └── index.ts
```

## Running the Project

```bash
bun run dev        # starts both client and server concurrently
```

Client proxies all `/api/*` requests to the server — no CORS issues in dev.

## Authentication

BetterAuth handles auth on both sides.

**Server** (`server/src/lib/auth.ts`):
- Prisma adapter with PostgreSQL
- Email/password only — **sign up is disabled** (users must be seeded or created by an admin)
- Auth routes mounted at `/api/auth/*` via `toNodeHandler(auth)` — must come before `express.json()`
- User model has a custom `role` field (`agent` | `admin`); default role is `agent`, `input: false` (not user-settable)
- Required env var: `BETTER_AUTH_SECRET`

**Client** (`client/src/lib/auth-client.ts`):
- `createAuthClient` from `better-auth/react`, pointing at `VITE_API_URL`
- Session state: `authClient.useSession()` → `{ data: session, isPending }`
- Sign in: `authClient.signIn.email({ email, password }, { onError })`

**Env vars needed:**
```
# server
BETTER_AUTH_SECRET=
CLIENT_URL=http://localhost:5173

# client
VITE_API_URL=http://localhost:3000
```

## UI Components (shadcn/ui)

- Install components with `npx shadcn@4.6.0 add <component>` from `client/`
- Use version **4.6.0** — later versions have a known init bug
- Components use `@base-ui/react` primitives (not Radix UI)
- Path alias: `@/*` → `src/*`
- Theme tokens: `bg-background`, `text-foreground`, `text-destructive`, etc. — never hard-code colors

## Package Management

Use **bun** (not npm) for all installs in `client/`:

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
- Prisma: resolve via `mcp__context7__resolve-library-id`
- React Router: resolve via `mcp__context7__resolve-library-id`
- BetterAuth: resolve via `mcp__context7__resolve-library-id`

## Conventions

- All routes are prefixed `/api/` on the server
- Server port: `process.env.PORT ?? 3000`
- Client origin for CORS: `process.env.CLIENT_URL ?? 'http://localhost:5173'`
- TypeScript strict mode on both client and server
- No comments unless the WHY is non-obvious
