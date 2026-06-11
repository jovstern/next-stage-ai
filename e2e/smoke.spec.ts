import { expect, test } from '@playwright/test'
import { signIn } from './helpers'

test.describe('auth', () => {
  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/jobs')
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
  })
})

test.describe('signed in', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('dashboard shows KPIs, funnel, and next move', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Welcome back/ })).toBeVisible()
    await expect(page.getByText('Active applications')).toBeVisible()
    await expect(page.getByText('Pipeline funnel')).toBeVisible()
    await expect(page.getByText('Next move')).toBeVisible()
    // Seeded data: 4 non-rejected/offer applications are active
    await expect(page.getByText('Response rate')).toBeVisible()
  })

  test('job tracker board shows seeded jobs and table toggle works', async ({ page }) => {
    await page.goto('/jobs?view=board')
    await expect(page.getByText('Wiz')).toBeVisible()
    await expect(page.getByText('Datadog')).toBeVisible()

    await page.getByRole('tab', { name: 'Table' }).click()
    await expect(page).toHaveURL(/view=table/)
    await expect(page.getByRole('cell', { name: 'Monday.com' })).toBeVisible()
  })

  test('can add a job and open its detail page', async ({ page }) => {
    await page.goto('/jobs?view=board')
    await page.getByRole('button', { name: 'Add job' }).click()
    await page.getByRole('textbox', { name: 'Company' }).fill('TestCorp')
    await page.getByRole('textbox', { name: 'Role' }).fill('QA Engineer')
    await page.getByRole('button', { name: 'Add to tracker' }).click()

    const card = page.getByRole('link', { name: /TestCorp/ })
    await expect(card).toBeVisible()
    await card.click()
    await expect(page.getByRole('heading', { name: 'QA Engineer' })).toBeVisible()

    // cleanup so reruns stay deterministic
    await page.getByRole('button', { name: 'Remove' }).click()
    await expect(page).toHaveURL(/\/jobs/)
  })

  test('job status change persists', async ({ page }) => {
    await page.goto('/jobs?view=board')
    await page.getByRole('link', { name: /Monday\.com/ }).click()
    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Interview' }).click()
    await page.reload()
    await expect(page.getByRole('combobox')).toContainText('Interview')
    // restore
    await page.getByRole('combobox').click()
    await page.getByRole('option', { name: 'Applied' }).click()
  })

  test('resume studio renders the seeded base resume', async ({ page }) => {
    await page.goto('/resume')
    await expect(page.getByRole('heading', { name: 'Resume Studio' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Demo User' })).toBeVisible()
    await expect(page.getByText('Led migration of the dashboard')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Export PDF' })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Tailor to a tracked job/ })).toBeVisible()
  })

  test('learning paths page renders generation options', async ({ page }) => {
    await page.goto('/learn')
    await expect(page.getByRole('button', { name: 'From tracked job' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'From target role' }).first()).toBeVisible()
  })

  test('guide panel opens with starters', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open guide' }).click()
    await expect(page.getByRole('heading', { name: 'Guide' })).toBeVisible()
    await expect(page.getByRole('textbox', { name: /Ask anything/ })).toBeVisible()
  })
})

// LLM-calling tests: real Gemini usage (cost + latency). Run with RUN_AGENT_TESTS=1.
test.describe('agents (live LLM)', () => {
  test.skip(!process.env.RUN_AGENT_TESTS, 'set RUN_AGENT_TESTS=1 to run live agent tests')

  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('guide agent answers a question', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/')
    await page.getByRole('button', { name: 'Open guide' }).click()
    await page.getByRole('textbox', { name: /Ask anything/ }).fill('How do I tailor my resume?')
    await page.getByRole('textbox', { name: /Ask anything/ }).press('Enter')
    await expect(page.getByText(/Resume Studio/).nth(1)).toBeVisible({ timeout: 90_000 })
  })

  test('tailor flow produces a match score', async ({ page }) => {
    test.setTimeout(300_000)
    await page.goto('/jobs?view=board')
    await page.getByRole('link', { name: /Wiz/ }).click()
    await page.getByRole('link', { name: 'Tailor resume' }).click()
    await expect(page.getByText(/Match score: \d+\/100/)).toBeVisible({ timeout: 280_000 })
  })
})
