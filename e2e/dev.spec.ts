import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the component gallery has no accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dev/ui')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations).toEqual([])
})

test('a dialog takes focus, closes on Escape and gives focus back', async ({ page }) => {
  await page.goto('/dev/ui')
  const opener = page.getByRole('button', { name: 'افتحوا الاستراحة' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'استراحة شاي' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator(':focus')).toHaveCount(1)
  // The page behind is inert.
  await opener.focus()
  await expect(opener).not.toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test('D6: every lectern name is readable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const count of [4, 5, 6]) {
    await page.goto(`/dev/ui/play?n=${count}`)
    const names = page.getByRole('region', { name: 'النقاط' }).locator('li > span:first-child')
    await expect(names).toHaveCount(count)
    const cut = await names.evaluateAll((all) =>
      all.filter((e) => {
        const r = e.getBoundingClientRect()
        const clipped = e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight
        return clipped || r.left < 0 || r.right > innerWidth
      }),
    )
    expect(cut, `${count} contestants`).toHaveLength(0)
  }
})

test('D7: a turn fits a phone on its side', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/dev/ui/play?n=4')
  const answers = page.getByRole('button', { name: /المحيط/ })
  const scores = page.getByRole('region', { name: 'النقاط' }).locator('li > span:last-child')
  await expect(answers).toHaveCount(4)
  await expect(scores).toHaveCount(4)

  const fits = async () => {
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(390)
    for (const item of [...(await answers.all()), ...(await scores.all())])
      await expect(item).toBeInViewport({ ratio: 1 })
  }
  await fits()
  // And once answered, with the verdict, the fact and the next button.
  await answers.first().click()
  await expect(page.getByText(/الله عليكم|مش المرة دي/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'اللي بعده' })).toBeInViewport({ ratio: 1 })
  await fits()

  // Six names stay whole too.
  await page.goto('/dev/ui/play?n=6')
  const names = page.getByRole('region', { name: 'النقاط' }).locator('li > span:first-child')
  await expect(names).toHaveCount(6)
  await page.evaluate(() => document.fonts.ready)
  expect(await names.evaluateAll((all) => all.filter((e) => e.scrollHeight > e.clientHeight).length)).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(390)
})
