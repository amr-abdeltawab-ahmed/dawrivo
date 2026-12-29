import { expect, test } from '@playwright/test'
import { begin, button, nextButton, open, playTurn, saved } from './helpers'

// The one test that runs at all three sizes.
test('a whole two-team game, from Home to the winner and a rematch', async ({ page }) => {
  await open(page)
  await page.getByRole('link', { name: /^سين وجيم/ }).click()
  await begin(page, '٢')
  await expect(page.getByRole('heading', { level: 2, name: 'فريق الكنبة' })).toBeVisible()
  await expect(page.getByText('كل الفريق يلعب')).toBeVisible()
  await expect(button(page, 'افتحوا الستارة')).toBeFocused()

  for (let turn = 0; turn < 4; turn++) {
    // The first team is right every time, the second never.
    await playTurn(page, turn % 2 === 0)
    await expect(page.getByRole('status')).toContainText(turn % 2 === 0 ? 'الله عليكم!' : 'مش المرة دي')
    await expect(nextButton(page)).toBeFocused()
    await nextButton(page).click()
  }

  await expect(page).toHaveURL(/results/)
  await expect(page.getByRole('heading', { level: 1, name: 'فريق الكنبة' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'الترتيب' }).getByText('٤٠٠')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'فريق الكنبة' })).toBeVisible()

  const before = await saved(page)
  await button(page, 'عايزين الإعادة!').click()
  await expect(button(page, 'افتحوا الستارة')).toBeVisible()
  const after = await saved(page)
  expect(after.contestants.map((c) => c.score)).toEqual([0, 0])
  const used = new Set(before.turns.map((t) => t.itemId))
  expect(after.turns.filter((t) => used.has(t.itemId))).toEqual([])
})
