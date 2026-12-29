import { expect, test, type Page } from '@playwright/test'
import { button, nextButton, open, timer } from './helpers'

test.skip(({ viewport }) => viewport?.width !== 1440, 'sets its own sizes')

const names = ['trivia', 'image', 'forbidden', 'song', 'quote', 'truth', 'speed']

/** Four teams, this game, one round; then ready, play and reveal, each handed to look. */
async function turn(page: Page, game: string, look: (phase: string) => Promise<void>) {
  await page.goto(`/setup/${game}`)
  while (await button(page, '+ فريق كمان').count()) await button(page, '+ فريق كمان').click()
  await button(page, 'يلا نبدأ').click()
  if (await button(page, 'ابدأوا من جديد').count()) await button(page, 'ابدأوا من جديد').click()
  await expect(button(page, 'افتحوا الستارة')).toBeVisible()
  await look('ready')
  await button(page, 'افتحوا الستارة').click()
  await expect(timer(page)).toBeVisible()
  await look('play')
  await page.locator('button.ans').first().click()
  if (await button(page, 'ولا حد').count()) await button(page, 'ولا حد').click()
  await expect(nextButton(page)).toBeVisible()
  await look('reveal')
}

const height = (page: Page) =>
  page.evaluate(() => document.fonts.ready.then(() => document.documentElement.scrollHeight))

test('a phone: the main action is on screen without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  for (const game of names) {
    await turn(page, game, async (phase) => {
      await page.evaluate(() => document.fonts.ready)
      const main = page.locator(phase === 'play' ? 'button.ans' : '[data-key="main"]')
      for (const action of await main.all()) await expect(action, `${game} ${phase}`).toBeInViewport({ ratio: 1 })
      // Reported, not required: long questions may scroll.
      const tall = await height(page)
      if (tall > 844) console.log(`${game} ${phase}: ${tall}px`)
    })
  }
})

for (const [width, tall] of [
  [1920, 1080],
  [3840, 2160],
]) {
  test(`TV mode at ${width}x${tall}: a turn fits`, async ({ page }) => {
    await page.setViewportSize({ width, height: tall })
    await page.addInitScript(() =>
      localStorage.setItem('dawrivo:settings', JSON.stringify({ state: { tv: true }, version: 1 })),
    )
    await open(page)
    await expect(page.locator('html')).toHaveClass(/tv/)
    for (const game of names) {
      await turn(page, game, async (phase) => expect(await height(page), `${game} ${phase}`).toBeLessThanOrEqual(tall))
    }
  })
}

/** Everything a finger presses, smaller than 44px either way. */
const small = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a[href], button, input, summary')]
      .filter((e) => e.checkVisibility())
      .map((e) => ({ e, box: e.getBoundingClientRect() }))
      .filter(({ box }) => box.width < 43.5 || box.height < 43.5)
      .map(({ e, box }) => `${e.outerHTML.slice(0, 80)} ${Math.round(box.width)}x${Math.round(box.height)}`),
  )

for (const [label, settings, media] of [
  ['the motion switch off', { motion: false }, 'no-preference'],
  ['reduced motion', {}, 'reduce'],
] as const) {
  test(`with ${label}: nothing moves, and every target is big enough, on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.addInitScript(
      (state) => localStorage.setItem('dawrivo:settings', JSON.stringify({ state, version: 1 })),
      settings,
    )
    await page.emulateMedia({ reducedMotion: media })
    const look = async (where: string) => {
      expect(await page.evaluate(() => document.getAnimations().length), where).toBe(0)
      expect(await small(page), where).toEqual([])
    }
    for (const path of ['/', '/history', '/settings', '/no-such-page', '/setup/party']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (path === '/setup/party') await page.getByText('إعدادات أكتر').click()
      await look(path)
    }
    await turn(page, 'trivia', look)
    await button(page, 'استراحة').click()
    await look('pause')
    await button(page, 'عدّلوا النقط').click()
    await look('pause score')
    await page.goto('/')
    await look('home with a game to resume')
  })
}
