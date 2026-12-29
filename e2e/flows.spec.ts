import { expect, test } from '@playwright/test'
import { begin, button, nextButton, open, playTurn, saved, timer } from './helpers'

// These set what they need themselves, so one size is enough.
test.skip(({ viewport }) => viewport?.width !== 1440, 'runs once')

test('a reload mid-question comes back paused; a double click scores once', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  await button(page, 'افتحوا الستارة').click()
  await page.clock.runFor(6000)
  await expect(timer(page)).toHaveAccessibleName('باقي ١٤ ثانية')
  const before = await saved(page)
  const options = page.locator('button.ans')
  const texts = await options.allTextContents()

  await page.reload()
  const pause = page.getByRole('dialog', { name: 'استراحة شاي' })
  await expect(pause).toBeVisible()
  // The page behind is inert: an answer cannot even take the focus (D3).
  await options.first().focus()
  await expect(options.first()).not.toBeFocused()
  await expect(button(page, 'كمّلوا السهرة')).toBeFocused()
  await page.clock.runFor(60_000)
  expect((await saved(page)).phase).toBe('play')

  await button(page, 'كمّلوا السهرة').click()
  await expect(timer(page)).toHaveAccessibleName('باقي ١٤ ثانية')
  expect(await options.allTextContents()).toEqual(texts)

  const correct = before.turns[0].correct!
  await button(page, correct).dblclick()
  await expect(nextButton(page)).toBeVisible()
  const after = await saved(page)
  expect(after.results).toHaveLength(1)
  expect(after.contestants.map((c) => c.score)).toEqual([170, 0])
})

test('a tie, then the tie-break', async ({ page }) => {
  await open(page, '/setup/trivia')
  await begin(page, '١')
  for (let turn = 0; turn < 2; turn++) {
    await playTurn(page)
    await nextButton(page).click()
  }
  await expect(page.getByRole('heading', { level: 1, name: 'تعادل نار!' })).toBeVisible()
  await button(page, 'جولة فاصلة').click()
  await expect(page.getByText('جولة فاصلة')).toBeVisible()
  await playTurn(page, false)
  await nextButton(page).click()
  await playTurn(page)
  await nextButton(page).click()
  await expect(page.getByRole('heading', { level: 1, name: 'فريق البلكونة' })).toBeVisible()
})

test('D5: a half-typed name stays with its team', async ({ page }) => {
  await open(page, '/setup/trivia')
  await button(page, '+ فريق كمان').click()
  const inputs = page.getByRole('textbox', { name: 'اسم لاعب جديد' })
  await inputs.nth(2).fill('من')
  await page.getByRole('button', { name: 'امسح الفريق' }).first().click()
  await expect(inputs).toHaveCount(2)
  await expect(inputs.nth(0)).toHaveValue('')
  await expect(inputs.nth(1)).toHaveValue('من')
  await inputs.nth(1).press('Enter')
  await expect(page.getByRole('button', { name: 'امسح من' })).toBeVisible()
})

test('a party of three rounds, reloaded in the middle', async ({ page }) => {
  await open(page, '/setup/party')
  await begin(page, '٣')
  const { turns } = await saved(page)
  expect(new Set(turns.map((t) => t.gameId)).size).toBe(3)

  for (let turn = 0; turn < turns.length; turn++) {
    await expect(page.getByText('اللعبة الجاية')).toHaveCount(turn % 2 === 0 ? 1 : 0)
    // The second team misses its turns, so the totals differ.
    await playTurn(page, turn % 2 === 0)
    if (turn === 2) {
      const points = (await saved(page)).results
      await page.reload()
      await button(page, 'كمّلوا السهرة').click()
      expect((await saved(page)).results).toEqual(points)
    }
    await nextButton(page).click()
    if (turn === 1 || turn === 3) {
      await expect(page.getByRole('heading', { name: /^الترتيب بعد الجولة/ })).toBeVisible()
      await button(page, 'كمّلوا').click()
    }
  }

  await expect(page).toHaveURL(/results/)
  const end = await saved(page)
  const total = (id: string) => end.results.filter((r) => r.contestantId === id).reduce((n, r) => n + r.points, 0)
  expect(end.contestants.map((c) => c.score)).toEqual(end.contestants.map((c) => total(c.id)))
  const cells = page.getByRole('row', { name: /^المجموع/ }).getByRole('cell')
  await expect(cells).toHaveText(end.contestants.map((c) => c.score.toLocaleString('ar-EG', { useGrouping: false })))
  await expect(page.getByRole('row')).toHaveCount(5)
})

test('individuals in a judged game: who guessed, or nobody', async ({ page }) => {
  await open(page, '/setup/forbidden')
  await button(page, 'كل واحد لنفسه').click()
  await button(page, '+ لاعب كمان').click()
  await begin(page, '١')
  await expect(page.getByText('كل الفريق يلعب')).toHaveCount(0)

  await button(page, 'افتحوا الستارة').click()
  await page.clock.runFor(5000)
  await button(page, 'عرفوها!').click()
  const picker = page.getByRole('group', { name: 'مين عرفها؟' })
  await expect(picker.getByRole('button')).toHaveText(['لاعب ٢', 'لاعب ٣', 'ولا حد'])
  // The clock has stopped: choosing slowly costs nothing.
  await page.clock.runFor(120_000)
  await expect(timer(page)).toHaveAccessibleName('باقي ٤٠ ثانية')
  await button(page, 'لاعب ٣').click()
  await expect(page.getByRole('status')).toContainText('١٠٠ نقطة لـلاعب ١، و٥٠ لـلاعب ٣')
  await nextButton(page).click()

  await button(page, 'افتحوا الستارة').click()
  await button(page, 'عرفوها!').click()
  await button(page, 'ولا حد').click()
  expect((await saved(page)).contestants.map((c) => c.score)).toEqual([100, 0, 50])
})

test('D7: every game fits a phone on its side with four teams', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await open(page)
  const paths = await page
    .getByRole('region', { name: 'الألعاب' })
    .getByRole('link')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!))
  for (const path of paths) {
    await page.goto(path)
    // Four teams are remembered from the first time round.
    while (await button(page, '+ فريق كمان').count()) await button(page, '+ فريق كمان').click()
    await button(page, 'يلا نبدأ').click()
    const replace = button(page, 'ابدأوا من جديد')
    if (path !== paths[0]) await replace.click()
    await button(page, 'افتحوا الستارة').click()
    await expect(timer(page)).toBeVisible()
    const fits = () => page.evaluate(() => document.fonts.ready.then(() => document.documentElement.scrollHeight))
    expect(await fits(), `${path} play`).toBeLessThanOrEqual(390)
    await page.locator('button.ans').first().click()
    await expect(nextButton(page)).toBeVisible()
    expect(await fits(), `${path} reveal`).toBeLessThanOrEqual(390)
  }
})
