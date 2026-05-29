import { test, expect } from '../fixtures/index'

const WEBHOOK_URL = 'http://localhost:3000/api/webhooks/email'
const TICKETS_API_URL = 'http://localhost:3000/api/tickets'

const validPayload = {
  subject: 'My printer is on fire',
  body: 'Please help, smoke everywhere.',
  fromEmail: 'user@example.com',
  fromName: 'Test User',
}

// ---------------------------------------------------------------------------
// Webhook creates a ticket
// ---------------------------------------------------------------------------

test.describe('POST /api/webhooks/email', () => {
  test('returns 201 and an id when payload is valid', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, { data: validPayload })

    expect(response.status()).toBe(201)
    const body = await response.json()
    expect(typeof body.id).toBe('string')
    expect(body.id.length).toBeGreaterThan(0)
  })

  test('works without the optional fromName field', async ({ request }) => {
    const { fromName: _, ...payloadWithoutName } = validPayload
    const response = await request.post(WEBHOOK_URL, { data: payloadWithoutName })

    expect(response.status()).toBe(201)
    const body = await response.json()
    expect(typeof body.id).toBe('string')
  })
})

// ---------------------------------------------------------------------------
// Validation errors
// ---------------------------------------------------------------------------

test.describe('POST /api/webhooks/email — validation', () => {
  test('returns 400 when subject is missing', async ({ request }) => {
    const { subject: _, ...payload } = validPayload
    const response = await request.post(WEBHOOK_URL, { data: payload })

    expect(response.status()).toBe(400)
    const body = await response.json()
    expect(typeof body.error).toBe('string')
    expect(body.error.length).toBeGreaterThan(0)
  })

  test('returns 400 when body is missing', async ({ request }) => {
    const { body: _, ...payload } = validPayload
    const response = await request.post(WEBHOOK_URL, { data: payload })

    expect(response.status()).toBe(400)
    const json = await response.json()
    expect(typeof json.error).toBe('string')
  })

  test('returns 400 when fromEmail is missing', async ({ request }) => {
    const { fromEmail: _, ...payload } = validPayload
    const response = await request.post(WEBHOOK_URL, { data: payload })

    expect(response.status()).toBe(400)
    const body = await response.json()
    expect(typeof body.error).toBe('string')
  })

  test('returns 400 when fromEmail is not a valid email', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, {
      data: { ...validPayload, fromEmail: 'not-an-email' },
    })

    expect(response.status()).toBe(400)
    const body = await response.json()
    expect(typeof body.error).toBe('string')
  })

  test('returns 400 when the entire body is empty', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, { data: {} })

    expect(response.status()).toBe(400)
    const body = await response.json()
    expect(typeof body.error).toBe('string')
  })
})

// ---------------------------------------------------------------------------
// Ticket appears in the UI
// ---------------------------------------------------------------------------

test.describe('ticket appears in /tickets after webhook', () => {
  test('row is visible with correct subject, email, category and status', async ({
    authenticatedPage: page,
    request,
  }) => {
    const uniqueSubject = `Webhook smoke test ${Date.now()}`

    const webhookResponse = await request.post(WEBHOOK_URL, {
      data: { ...validPayload, subject: uniqueSubject },
    })
    expect(webhookResponse.status()).toBe(201)

    await page.goto('/tickets')

    await expect(page.getByRole('cell', { name: uniqueSubject })).toBeVisible()
    await expect(page.getByRole('cell', { name: validPayload.fromEmail })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'general question' })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'open' })).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Auth guard on tickets list
// ---------------------------------------------------------------------------

test.describe('GET /api/tickets — auth guard', () => {
  test('returns 401 when no session cookie is present', async ({ request }) => {
    const response = await request.get(TICKETS_API_URL)

    expect(response.status()).toBe(401)
  })
})
