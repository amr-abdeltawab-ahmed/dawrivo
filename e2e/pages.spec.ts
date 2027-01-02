import { expect, test } from '@playwright/test'
import { begin, button, nextButton, open, playTurn, saved, timer } from './helpers'

test.skip(({ viewport }) => viewport?.width !== 1440, 'runs once')

test('history: delete one game, then all of it', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  for (let game = 0; game < 2; game++) {
    for (let turn = 0; turn < 2; turn++) {
      await playTurn(page)
      await nextButton(page).click()
    }
    if (game === 0) await button(page, 'عايزين الإعادة!').click()
  }
  await page.goto('/history')
  const remove = page.getByRole('button', { name: /^امسحوا سهرة/ })
  await expect(remove).toHaveCount(2)
  await remove.first().click()
  await expect(remove).toHaveCount(1)
  await button(page, 'امسحوا السجل كله').click()
  await button(page, 'امسحوا الكل').click()
  await expect(page.getByText('لسه مفيش سهرات')).toBeVisible()
  await page.reload()
  await expect(remove).toHaveCount(0)
})

test('leaving a turn pauses it; Settings comes back to it; the resume card can drop it', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  await button(page, 'افتحوا الستارة').click()
  await page.clock.runFor(4000)
  await page.getByRole('link', { name: 'الإعدادات' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'كواليس السهرة' })).toBeVisible()
  expect(await saved(page)).toMatchObject({ paused: true, phase: 'play' })
  await page.clock.runFor(60_000)
  await button(page, 'رجوع').click()
  await button(page, 'كمّلوا السهرة').click()
  await expect(timer(page)).toHaveAccessibleName('باقي ١٦ ثانية')

  // The browser's own Back button pauses too.
  await page.goBack()
  await page.goto('/')
  const card = page.getByRole('region', { name: 'كمّلوا السهرة' })
  await expect(card).toContainText('سين وجيم')
  await card.getByRole('button', { name: 'امسحوها' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'امسحوها' }).click()
  await expect(card).toHaveCount(0)
  await page.reload()
  await expect(card).toHaveCount(0)
})

test('a filter in setup is used, and a hint costs the speed bonus', async ({ page }) => {
  await open(page, '/setup/trivia')
  await page.getByText('إعدادات أكتر').click()
  await button(page, 'صعب').click()
  await begin(page, '١')
  const session = await saved(page)
  expect(session.config.level).toBe(3)
  await button(page, 'افتحوا الستارة').click()
  await page.getByRole('button', { name: /^تلميح/ }).click()
  await expect(page.locator('[data-hint]')).toBeFocused()
  await expect(page.getByRole('button', { name: /^تلميح/ })).toHaveCount(0)
  await button(page, session.turns[0].correct!).click()
  await expect(page.getByRole('status')).toContainText('١٠٠ نقطة')
})

test('the last five seconds are announced as one sentence', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  await button(page, 'افتحوا الستارة').click()
  const status = page.getByRole('status')
  await page.clock.runFor(14_000)
  await expect(status).toHaveText('')
  for (let second = 0; second < 3; second++) {
    await page.clock.runFor(1500)
    await expect(status).toHaveText('باقي ٥ ثواني')
  }
})

test('a whole game by keyboard alone, on an Arabic layout', async ({ page }) => {
  await open(page)
  const focused = page.locator(':focus')
  /** Arrows, as a TV remote would, until the control with this name is reached; then Enter. */
  const choose = async (name: RegExp) => {
    // A walk that covers a grid of two by two, whichever side the first step lands on.
    for (const arrow of ['ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowLeft']) {
      if (name.test((await focused.textContent().catch(() => '')) ?? '')) break
      await page.keyboard.press(arrow)
    }
    await expect(focused).toHaveText(name)
    await page.keyboard.press('Enter')
  }
  await page.keyboard.press('ArrowDown')
  await page.getByRole('link', { name: /^سين وجيم/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'مين ضد مين؟' })).toBeFocused()
  await button(page, 'يلا نبدأ').focus()
  await page.keyboard.press('Enter')
  await expect(button(page, 'افتحوا الستارة')).toBeFocused()

  // By position, right to left: the double card is left of the curtain button.
  await page.keyboard.press('ArrowLeft')
  await expect(focused).toHaveText(/كارت الدبل/)
  await page.keyboard.press('ArrowRight')
  await expect(focused).toHaveText('افتحوا الستارة')

  for (let turn = 0; turn < 4; turn++) {
    await page.keyboard.press('Space')
    await expect(timer(page)).toBeVisible()
    const { turns, turn: now } = await saved(page)
    const right = turns[now].options.indexOf(turns[now].correct!)
    if (turn === 0) {
      await page.keyboard.press('KeyP')
      await expect(page.getByRole('dialog', { name: 'استراحة شاي' })).toBeVisible()
      await page.keyboard.press('Digit1')
      expect((await saved(page)).phase).toBe('play')
      await page.keyboard.press('KeyP')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
    }
    // The first team answers with its number, the second walks there with the arrows and misses.
    if (turn % 2 === 0) await page.keyboard.press(`Digit${right + 1}`)
    else await choose(new RegExp(`${turns[now].options.find((o) => o !== turns[now].correct)}`))
    await expect(nextButton(page)).toBeFocused()
    await page.keyboard.press('Space')
  }
  await expect(page.getByRole('heading', { level: 1, name: 'فريق الكنبة' })).toBeVisible()
  expect((await saved(page)).results).toHaveLength(4)
})

test('Space on a focused button presses it once, and M mutes', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  await button(page, 'العبوا كارت الدبل ×٢').focus()
  await page.keyboard.press('Space')
  await expect(button(page, 'الدبل شغّال ×٢')).toBeVisible()
  expect((await saved(page)).phase).toBe('ready')
  await page.keyboard.press('KeyM')
  await page.goto('/settings')
  await expect(page.getByRole('switch', { name: 'المؤثرات الصوتية' })).not.toBeChecked()
})

test('music plays on the menus, stops in a game and can be switched off', async ({ page }) => {
  await page.addInitScript(() => {
    // The loop is the only sound made this way that repeats.
    const loops = new Set<AudioBufferSourceNode>()
    const { start, stop } = AudioBufferSourceNode.prototype
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) loops.add(this)
      start.apply(this, args)
    }
    AudioBufferSourceNode.prototype.stop = function (...args) {
      loops.delete(this)
      stop.apply(this, args)
    }
    Object.assign(window, { loops: () => loops.size })
  })
  const playing = () => page.evaluate(() => (window as unknown as { loops: () => number }).loops())
  await open(page, '/settings')
  expect(await playing()).toBe(0)
  const music = page.getByRole('switch', { name: 'مزيكا القوايم' })
  await music.click()
  await expect(music).not.toBeChecked()
  await music.click()
  await expect.poll(playing).toBe(1)
  await music.click()
  await expect.poll(playing).toBe(0)
  await music.click()
  await expect.poll(playing).toBe(1)
  await button(page, 'رجوع')
    .or(page.getByRole('link', { name: 'رجوع' }))
    .click()
  await page
    .getByRole('link', { name: /سين وجيم/ })
    .first()
    .click()
  await expect.poll(playing).toBe(1)
  await begin(page, '١')
  await expect.poll(playing).toBe(0)
})
