import { test, expect } from '@playwright/test'

// The flag is inlined at build time, so each run covers the mode it was built with.
const ON = process.env.NEXT_PUBLIC_FF_VISUAL_PROOF === 'true'

test.use({ serviceWorkers: 'block' })

test.describe('visual proof off', () => {
  test.skip(ON, 'built with the flag on')

  test('keeps the previous screens', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.getByTestId('home-hero')).toBeVisible()
    await expect(page.getByTestId('vp-home')).toHaveCount(0)
    await page.goto('/waitlist')
    await expect(page.getByTestId('vp-landing-hero')).toHaveCount(0)
    await page.goto('/professionals')
    await expect(page).toHaveURL(/sortBy=rating/)
    await page.goto('/professional/1')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByTestId('vp-profile')).toHaveCount(0)
    const html = await (await request.get('/demo/visual-proof')).text()
    expect(html).not.toContain('data-testid="vp-demo"')
  })
})

test.describe('visual proof on', () => {
  test.skip(!ON, 'built with the flag off')

  test('home opens the existing request flow with a photo', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'מה צריך לתקן?' })).toBeVisible()
    await expect(page.getByTestId('vp-active-job')).toBeVisible()
    await page.getByRole('link', { name: 'צרף תמונה' }).click()
    await expect(page).toHaveURL(/\/request\/quick\?attach=1/)
    const photos = page.getByTestId('vp-quick-photos')
    await photos.locator('input[type=file]').setInputFiles('public/visual-proof-demo/pipe-before.webp')
    await expect(photos.locator('img')).toHaveCount(1)
    await page.locator('textarea').fill('נזילה מתחת לכיור')
    await page.locator('button[type=submit]').click()
    await expect(page).toHaveURL(/\/tracking\//, { timeout: 15_000 })
  })

  test('landing keeps the waitlist form and plays video on demand', async ({ page }) => {
    await page.goto('/waitlist')
    await expect(page.locator('#waitlist-panel')).toBeVisible()
    await page.getByRole('button', { name: 'סרטון' }).click()
    await expect(page.locator('video')).toHaveCount(0)
    await page.getByTestId('vp-video').getByRole('button').click()
    await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0)
    await expect(page.getByTestId('vp-captions')).not.toBeEmpty()
  })

  test('catalog sorts by performance and respects manual sort', async ({ page }) => {
    await page.goto('/professionals')
    await expect(page).toHaveURL(/sortBy=performance/)
    await expect(page.getByTestId('vp-media-fallback').first()).toBeVisible()
    await page.goto('/professionals?sortBy=price')
    await expect(page.getByTestId('vp-pro-card').first()).toBeVisible()
    await expect(page).toHaveURL(/sortBy=price/)
  })

  test('profile zoom works by keyboard and CTA reaches the form', async ({ page }) => {
    await page.goto('/professional/1')
    const frame = page.getByTestId('vp-before-after').first().getByRole('button').first()
    await frame.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('dialog[open]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog[open]')).toHaveCount(0)
    await page.getByRole('link', { name: 'בקשת שירות' }).click()
    await expect(page).toHaveURL(/\/request\/new\?professional=1/)
  })

  test('broken video and image fall back', async ({ page }) => {
    await page.route('**/visual-proof-demo/**', (r) => r.abort())
    await page.goto('/professional/1')
    await expect(page.getByTestId('vp-media-error').first()).toBeVisible()
    await page.getByTestId('vp-video').getByRole('button').click()
    await expect(page.getByTestId('vp-video')).toHaveAttribute('data-state', 'error')
    await expect(page.getByRole('button', { name: 'ניסיון נוסף' })).toBeVisible()
  })

  test('closed region from the API still goes to the waitlist', async ({ page }) => {
    await page.route('**/api/requests', (r) =>
      r.request().method() === 'POST'
        ? r.fulfill({ status: 403, json: { code: 'REGION_CLOSED', waitlistPath: '/waitlist?city=x' } })
        : r.continue(),
    )
    await page.goto('/request/quick?category=ac')
    await expect(page.locator('select')).toHaveValue('ac')
    await page.locator('textarea').fill('מזגן מטפטף')
    await page.locator('button[type=submit]').click()
    await expect(page).toHaveURL(/\/waitlist\?city=x/)
  })

  test('demo walks a job from fault to manager view', async ({ page }) => {
    await page.goto('/demo/visual-proof')
    for (const name of ['למצוא בעל מקצוע', 'לפתוח קריאה', 'בעל המקצוע מקבל', 'יציאה לדרך', 'תחילת עבודה', 'סיום וצירוף תיעוד', 'לתצוגת המנהל']) {
      await page.getByRole('button', { name }).click()
    }
    await expect(page.getByRole('heading', { name: 'מנהל התחזוקה רואה מה נסגר' })).toBeVisible()
  })
})
