import { test, expect, loginAs, ADMIN_EMAIL, ADMIN_PASSWORD } from '../fixtures/index'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function fillAndSubmit(
  page: Parameters<typeof loginAs>[0],
  email: string,
  password: string,
) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

// ---------------------------------------------------------------------------
// Successful authentication
// ---------------------------------------------------------------------------

test.describe('successful login', () => {
  test('redirects to / after valid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')

    const responsePromise = page.waitForResponse(
      (r) => r.url().includes('/api/auth/sign-in/email') && r.status() === 200,
    )
    await fillAndSubmit(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await responsePromise

    await page.waitForURL('/')
    await expect(page).toHaveURL('/')
  })
})

// ---------------------------------------------------------------------------
// Server-side credential failures
// ---------------------------------------------------------------------------

test.describe('server-side credential failures', () => {
  test('shows error message when password is wrong', async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')

    const responsePromise = page.waitForResponse(
      (r) => r.url().includes('/api/auth/sign-in/email'),
    )
    await fillAndSubmit(page, ADMIN_EMAIL, 'wrong-password')
    await responsePromise

    await expect(
      page.getByText(/invalid email or password/i),
    ).toBeVisible()
    await expect(page).toHaveURL('/login')
  })

  test('shows error message when email does not exist', async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')

    const responsePromise = page.waitForResponse(
      (r) => r.url().includes('/api/auth/sign-in/email'),
    )
    await fillAndSubmit(page, 'nobody@nowhere.test', ADMIN_PASSWORD)
    await responsePromise

    await expect(
      page.getByText(/invalid email or password/i),
    ).toBeVisible()
    await expect(page).toHaveURL('/login')
  })
})

// ---------------------------------------------------------------------------
// Client-side validation (zod + react-hook-form, mode: 'onTouched')
// The form has noValidate so the browser won't intercept these.
// Validation runs on blur for individual fields and on submit for all fields.
// No network request should be sent for any of these cases.
// ---------------------------------------------------------------------------

test.describe('client-side validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')
  })

  test('shows inline error for invalid email format on blur', async ({ page }) => {
    let requestFired = false
    await page.route('**/api/auth/sign-in/email', () => { requestFired = true })

    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Email').blur()

    await expect(page.getByText('Invalid email address')).toBeVisible()
    expect(requestFired).toBe(false)
  })

  test('email input has aria-invalid after invalid value', async ({ page }) => {
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Email').blur()

    await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  test('shows inline error for empty password on submit', async ({ page }) => {
    let requestFired = false
    await page.route('**/api/auth/sign-in/email', () => { requestFired = true })

    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Password is required')).toBeVisible()
    expect(requestFired).toBe(false)
  })

  test('password input has aria-invalid when empty on submit', async ({ page }) => {
    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByLabel('Password')).toHaveAttribute('aria-invalid', 'true')
  })

  test('shows errors for both fields when form is submitted empty', async ({ page }) => {
    let requestFired = false
    await page.route('**/api/auth/sign-in/email', () => { requestFired = true })

    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Invalid email address')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
    expect(requestFired).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Submit button state
// ---------------------------------------------------------------------------

test.describe('submit button behaviour', () => {
  test('shows loading text while request is in flight', async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')

    // Delay the sign-in response so we can observe the loading state.
    await page.route('**/api/auth/sign-in/email', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 300))
      await route.continue()
    })

    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Password').fill(ADMIN_PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByRole('button', { name: /signing in/i })).toBeVisible()
  })

  test('button is disabled while request is in flight', async ({ page }) => {
    await page.goto('/login')
    await page.waitForURL('/login')

    await page.route('**/api/auth/sign-in/email', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 300))
      await route.continue()
    })

    await page.getByLabel('Email').fill(ADMIN_EMAIL)
    await page.getByLabel('Password').fill(ADMIN_PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByRole('button', { name: /signing in/i })).toBeDisabled()
  })
})

// ---------------------------------------------------------------------------
// Already-authenticated redirect
// ---------------------------------------------------------------------------

test.describe('already-authenticated redirect', () => {
  test('visiting /login when authenticated redirects to /', async ({ authenticatedPage: page }) => {
    await page.goto('/login')
    await page.waitForURL('/')
    await expect(page).toHaveURL('/')
  })
})

// ---------------------------------------------------------------------------
// Session persistence
// ---------------------------------------------------------------------------

test.describe('session persistence', () => {
  test('user remains authenticated after a full page reload', async ({ page }) => {
    await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
    await page.waitForURL('/')

    await page.reload()
    await page.waitForURL('/')

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { name: 'Helpdesk' })).toBeVisible()
  })
})
