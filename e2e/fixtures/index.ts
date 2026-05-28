import { test as base, expect, type Page } from '@playwright/test'
import path from 'path'
import fs from 'fs'

const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL ?? 'admin@test.local'
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? 'test-admin-password'
const AUTH_STATE_PATH = path.join(__dirname, '../.auth/admin.json')

async function loginAs(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login')
  await page.waitForURL('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await Promise.all([
    page.waitForURL('/'),
    page.getByRole('button', { name: 'Sign in' }).click(),
  ])
}

type AuthFixtures = {
  authenticatedPage: Page
}

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ browser }, use) => {
    if (!fs.existsSync(AUTH_STATE_PATH)) {
      fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true })
      const page = await browser.newPage({ storageState: undefined })
      await loginAs(page, ADMIN_EMAIL, ADMIN_PASSWORD)
      await page.context().storageState({ path: AUTH_STATE_PATH })
      await page.close()
    }

    const context = await browser.newContext({ storageState: AUTH_STATE_PATH })
    const page = await context.newPage()
    await use(page)
    await context.close()
  },
})

export { expect, loginAs, ADMIN_EMAIL, ADMIN_PASSWORD }
