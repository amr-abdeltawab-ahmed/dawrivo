import { expect, test } from '@playwright/test'

const routes = [
  ['/', 'دوريفو', 'دوريفو | كل دور له حكاية'],
  ['/setup/party', 'مين ضد مين؟'],
  // Without a game there is nothing to play or to show.
  ['/play', 'دوريفو', 'دوريفو | كل دور له حكاية'],
  ['/results', 'دوريفو', 'دوريفو | كل دور له حكاية'],
  ['/history', 'سهرات فاتت'],
  ['/settings', 'كواليس السهرة'],
  ['/no-such-page', 'المشهد ده مش موجود'],
]

for (const [path, heading, title = `${heading} | دوريفو`] of routes) {
  test(`${path} opens by its address`, async ({ page, baseURL }) => {
    const errors: string[] = []
    const outside: string[] = []
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (request) => {
      const url = request.url()
      if (!url.startsWith('data:') && new URL(url).origin !== baseURL) outside.push(url)
    })

    await page.goto(path, { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')

    // check() alone also passes for a family that does not exist, so look at the loaded faces too.
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready
      return {
        checked: ['400 1rem Rakkas', '700 1rem "Alexandria Variable"'].map((f) => document.fonts.check(f, 'دوريفو')),
        loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
      }
    })
    expect(fonts.checked).toEqual([true, true])
    expect(fonts.loaded).toEqual(expect.arrayContaining(['Rakkas', 'Alexandria Variable']))

    const overflows = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(await overflows()).toBe(false)
    await page.setViewportSize({ width: 320, height: 640 })
    expect(await overflows()).toBe(false)
    // The curtains clip, so a heading that is too wide would not scroll: measure it.
    const box = await page.getByRole('heading', { level: 1 }).evaluate((h) => h.scrollWidth - h.clientWidth)
    expect(box).toBeLessThanOrEqual(0)

    expect(errors).toEqual([])
    expect(outside).toEqual([])
  })
}
