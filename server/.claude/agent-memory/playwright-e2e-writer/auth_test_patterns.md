---
name: auth_test_patterns
description: BetterAuth endpoint URL, login page selectors, loading/error text, and the authenticatedPage fixture pattern
metadata:
  type: project
---

**BetterAuth sign-in endpoint:** `POST /api/auth/sign-in/email`
Use `page.waitForResponse(r => r.url().includes('/api/auth/sign-in/email'))` to gate assertions on API completion.

**Login page selectors (semantic):**
- Email field: `page.getByLabel('Email')`
- Password field: `page.getByLabel('Password')`
- Submit button idle: `page.getByRole('button', { name: 'Sign in' })`
- Submit button loading: `page.getByRole('button', { name: /signing in/i })` — text is `'Signing in…'`

**Error text patterns:**
- Wrong password or missing user: BetterAuth returns a message matched by `/invalid email or password/i`
- Invalid email format (client-side): `'Invalid email address'` (zod message)
- Empty password (client-side): `'Password is required'` (zod message)
- Server errors land in `errors.root` and render as a plain `<p>` (no role=alert)

**aria-invalid:** Both `<Input>` components set `aria-invalid={!!errors.field}`, so `toHaveAttribute('aria-invalid', 'true')` is a reliable assertion for invalid field state.

**Form mode:** `onTouched` — field errors appear on blur; all errors appear on submit attempt.

**`authenticatedPage` fixture (in `e2e/fixtures/index.ts`):**
- Lazily creates `e2e/.auth/admin.json` on first use via real browser login
- Subsequent uses within a run load the saved storageState (fast)
- Opens a fresh BrowserContext per test so session cookies are isolated
- Import: `import { test, expect } from '../fixtures/index'`

**`loginAs` helper:**
- Exported from `e2e/fixtures/index.ts`
- Navigates to `/login`, fills credentials, clicks submit, awaits `waitForURL('/')`
- Use for tests that need to perform the login flow as part of the test itself

**Why:** BetterAuth's sign-in response is a 200 even on credential failure (error in body), so checking `r.status() === 200` is only reliable for successful logins.
**How to apply:** For failure scenarios, wait for the response without a status filter, then assert the error message text.
