import type { Page } from '@playwright/test'

export const DEMO_CLAIMS = {
  sub: 'demo-user',
  email: 'demo@next-stage.ai',
  email_verified: true,
  name: 'Demo User',
}

declare global {
  interface Window {
    __signInForTests?: (claims: object) => Promise<unknown>
  }
}

/** Sign in as the seeded demo user via the emulator-only test hook. */
export async function signIn(page: Page) {
  await page.goto('/login')
  await page.waitForFunction(() => typeof window.__signInForTests === 'function')
  await page.evaluate((claims) => window.__signInForTests!(claims), DEMO_CLAIMS)
  await page.waitForURL(/\/(?!login)/)
}
