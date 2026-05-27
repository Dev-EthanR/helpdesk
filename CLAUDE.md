# Helpdesk

AI-powered ticket management system. Agents receive support emails, which are auto-classified and responded to using Claude AI.

## Tech Stack

- **Client**: React 19 + TypeScript + Tailwind CSS v4 + React Router v7 (Vite, port 5173)
- **Server**: Express v5 + TypeScript, running on Bun (port 3000)
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: Database-backed sessions (`express-session` + `connect-pg-simple`)
- **AI**: Anthropic Claude API (classification, summaries, suggested replies)
- **Email**: SendGrid or Mailgun (inbound webhooks + outbound replies)
- **Deployment**: Docker + Railway/Fly.io

## Project Structure

```
helpdesk/
├── client/         # React app (Vite)
│   └── src/
│       ├── main.tsx
│       └── App.tsx
└── server/         # Express API
    └── src/
        └── index.ts
```

## Running the Project

```bash
bun run dev        # starts both client and server concurrently
```

Client proxies all `/api/*` requests to the server — no CORS issues in dev.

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
- Prisma: resolve via `mcp__context7__resolve-library-id`
- React Router: resolve via `mcp__context7__resolve-library-id`

## Conventions

- All routes are prefixed `/api/` on the server
- Server port: `process.env.PORT ?? 3000`
- Client origin for CORS: `process.env.CLIENT_URL ?? 'http://localhost:5173'`
- TypeScript strict mode on both client and server
- No comments unless the WHY is non-obvious
