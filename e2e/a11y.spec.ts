import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { begin, button, nextButton, open, playTurn } from './helpers'

test.skip(({ viewport }) => viewport?.width !== 1440, 'runs once')

async function check(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(violations, where).toEqual([])
}

test('no accessibility violations from setup to history', async ({ page }) => {
  // Axe runs a dozen times in one game.
  test.setTimeout(120_000)
  await open(page, '/setup/party')
  // Axe needs timers that run.
  await page.clock.resume()
  await page.getByText('إعدادات أكتر').click()
  await check(page, 'setup')
  await begin(page, '٣')
  await check(page, 'ready')
  await button(page, 'افتحوا الستارة').click()
  await check(page, 'play')
  await button(page, 'استراحة').click()
  await check(page, 'pause')
  await button(page, 'عدّلوا النقط').click()
  await check(page, 'pause score')
  await button(page, 'تمام').click()
  await button(page, 'ابدأوا من الأول').click()
  await button(page, 'أيوه، من الأول').click()
  for (let turn = 0; turn < 6; turn++) {
    await playTurn(page)
    if (turn === 0) await check(page, 'reveal')
    await nextButton(page).click()
    if (turn === 1 || turn === 3) {
      await expect(page.getByRole('heading', { name: /^الترتيب/ })).toBeVisible()
      if (turn === 1) await check(page, 'standings')
      await button(page, 'كمّلوا').click()
    }
  }
  await expect(page).toHaveURL(/results/)
  await check(page, 'results')
  await page.goto('/settings')
  await check(page, 'settings')
  await page.goto('/history')
  await check(page, 'history')
  await page.goto('/')
  await check(page, 'home')
  await page.goto('/no-such-page')
  await check(page, 'not found')
})

test('nor in the hint, the guesser picker and the resume card', async ({ page }) => {
  await open(page, '/setup/trivia')
  await page.clock.resume()
  await page.getByText('إعدادات أكتر').click()
  await button(page, 'صعب').click()
  await check(page, 'setup with a filter')
  await begin(page, '١')
  await button(page, 'افتحوا الستارة').click()
  await page.getByRole('button', { name: /^تلميح/ }).click()
  await check(page, 'hint')
  await page.goto('/')
  await check(page, 'resume card')

  await page.goto('/setup/forbidden')
  await button(page, 'كل واحد لنفسه').click()
  await button(page, 'يلا نبدأ').click()
  await button(page, 'ابدأوا من جديد').click()
  await button(page, 'افتحوا الستارة').click()
  await button(page, 'عرفوها!').click()
  await check(page, 'guesser picker')
})
