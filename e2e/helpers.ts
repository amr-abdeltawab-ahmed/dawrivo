import { expect, type Page } from '@playwright/test'
import type { Session } from '../src/engine/types'

/** Home, with a clock that moves only when the test says so, so nothing waits for real. */
export async function open(page: Page, path = '/') {
  await page.clock.install({ time: new Date('2026-01-01T19:00:00') })
  await page.clock.pauseAt(new Date('2026-01-01T20:00:00'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
}

/** The saved game: where a test reads the right answers from. */
export const saved = (page: Page): Promise<Session> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('dawrivo:session')!).state.session)

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

export const timer = (page: Page) => page.getByRole('timer')

/** Picks the number of rounds in setup and starts. */
export async function begin(page: Page, rounds: string) {
  await page.getByRole('group', { name: 'عدد الجولات' }).getByRole('button', { name: rounds, exact: true }).click()
  await button(page, 'يلا نبدأ').click()
  await expect(button(page, 'افتحوا الستارة')).toBeVisible()
}

/** Plays the current turn to its reveal, right or wrong. */
export async function playTurn(page: Page, right = true) {
  await button(page, 'افتحوا الستارة').click()
  await expect(timer(page)).toBeVisible()
  const session = await saved(page)
  const turn = session.turns[session.turn]
  if (turn.kind === 'choice') {
    await button(page, right ? turn.correct! : turn.options.find((o) => o !== turn.correct)!).click()
  } else {
    // The yes button comes first, the no button second.
    await page
      .locator('button.ans')
      .nth(right ? 0 : 1)
      .click()
  }
}

export const nextButton = (page: Page) => page.getByRole('button', { name: /^(اللي بعده|شوفوا مين كسب)$/ })
