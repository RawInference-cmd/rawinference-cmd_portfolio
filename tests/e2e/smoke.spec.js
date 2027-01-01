import { expect, test } from '@playwright/test'

const xssPayload = '<script>alert(1)</script>'
const portfolioFixture = {
  profile: { name: xssPayload, email: 'smoke@example.test' },
  experience: [],
  education: [],
  languages: [],
  stats: [],
  socialLinks: [],
  skillCategories: [
    {
      id: 'development',
      title: 'Development',
      iconKey: 'layers',
      skills: [
        { id: 1, name: 'React', level: 'Advanced', score: 90, iconKey: 'react' },
      ],
    },
    {
      id: 'empty',
      title: 'Empty Category',
      iconKey: 'code',
      skills: [],
    },
  ],
  certificates: [],
  projects: [
    {
      id: 'smoke-project',
      title: 'Smoke Project',
      description: 'A project used by the browser smoke suite.',
      category: 'Engineering',
      tech_stack: [],
      screenshots: [],
      links: [],
    },
  ],
  notes: [],
  projectCategories: ['All', 'Engineering'],
}

test('home page controls, project modal, and CV print work without browser errors', async ({ page }) => {
  const consoleErrors = []
  const pageErrors = []
  await page.addInitScript(() => {
    window.__printCalled = false
    window.print = () => {
      window.__printCalled = true
    }
  })
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.route('**/api/portfolio', (route) => route.fulfill({ json: portfolioFixture }))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'rawinference-cmd' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Terminal boot sequence' })).toBeHidden()

  await expect(page.getByText(xssPayload, { exact: true }).first()).toBeVisible()
  await expect(page.locator('script').filter({ hasText: 'alert(1)' })).toHaveCount(0)
  await expect(page.locator('#skills article')).toHaveCount(1)
  await expect(page.locator('#skills article svg')).toHaveCount(2)
  await expect(page.locator('#skills article')).not.toContainText('Empty Category')

  const prompt = page.getByRole('textbox', { name: 'rawinference-cmd@cv:~$' })
  await prompt.fill('help')
  await prompt.press('Enter')
  await expect(page.getByText(/Available commands:/)).toBeVisible()

  await page.getByRole('button', { name: 'projects', exact: true }).click()
  await expect(page.getByText(/scrolling to #projects/)).toBeVisible()
  await expect(page.getByText(/Smoke Project/).first()).toBeVisible()

  const closeOutput = page.getByRole('button', { name: 'Close output drawer' })
  if (await closeOutput.count()) await closeOutput.click()
  await page.mouse.wheel(0, -350)
  await page.getByRole('button', { name: './Smoke Project' }).click()
  await expect(page.getByRole('dialog', { name: 'cat ./projects/smoke-project.md' })).toBeVisible()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Switch to Material Lighter theme' }).click()
  await expect(page.getByRole('button', { name: /Switch to .* Dark theme/ })).toBeVisible()
  await page.getByRole('button', { name: 'Print CV as A4 PDF' }).click()
  await expect.poll(() => page.evaluate(() => window.__printCalled)).toBe(true)

  expect(consoleErrors).toHaveLength(0)
  expect(consoleErrors.filter((message) => /content security policy|csp/i.test(message))).toHaveLength(0)
  expect(pageErrors).toHaveLength(0)
})

test('admin login errors are clear and authenticated editors include Audit Logs', async ({ page }) => {
  const consoleErrors = []
  const expectedAuthFailures = []
  const pageErrors = []
  let authenticated = false
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    if (/401 \(Unauthorized\)/.test(message.text())) expectedAuthFailures.push(message.text())
    else consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.route('**/api/**', (route) => {
    const url = route.request().url()
    if (url.includes('/auth/csrf')) return route.fulfill({ json: { csrfToken: 'test-token' } })
    if (url.includes('/auth/login')) {
      return route.fulfill({ status: 401, json: { error: 'Invalid username or password.' } })
    }
    if (url.includes('/auth/me')) {
      return route.fulfill({ json: { authenticated, username: 'admin', user: { username: 'admin' } } })
    }
    return route.fulfill({ json: [] })
  })
  await page.goto('/admin')
  await expect(page.getByRole('button', { name: 'Sign In to Admin Studio' })).toBeVisible()
  await page.getByRole('textbox', { name: 'username:' }).fill('invalid')
  await page.locator('input[type="password"]').fill('invalid')
  await page.getByRole('button', { name: 'Sign In to Admin Studio' }).click()
  await expect(page.getByText(/Invalid username or password/i)).toBeVisible()

  authenticated = true
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Dashboard Overview' })).toBeVisible()
  await page.getByRole('button', { name: 'Audit Logs', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Audit Logs' })).toBeVisible()
  await expect(page.getByText('No audit records on this page.')).toBeVisible()

  expect(consoleErrors).toHaveLength(0)
  expect(expectedAuthFailures).toHaveLength(1)
  expect(pageErrors).toHaveLength(0)
})
