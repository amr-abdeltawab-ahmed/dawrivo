import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// These set their own sizes, so one project is enough.
test.skip(({ viewport }) => viewport?.width !== 1440, 'runs once')

test('home has no accessibility violations', async ({ page }) => {
  // Still, so that contrast is not measured in the middle of an animation.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations).toEqual([])
})

test('home never scrolls sideways', async ({ page }) => {
  await page.goto('/')
  const sizes = [
    [320, 640],
    [390, 844],
    [844, 390],
    [1020, 800],
    [1440, 900],
    [1920, 1080],
    [3840, 2160],
  ]
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const extra = await page.evaluate(() => {
      // <main> clips, so also look for content that pokes out of the window.
      const cards = [...document.querySelectorAll('.card, nav a, h1')].map((e) => e.getBoundingClientRect())
      return {
        scroll: document.documentElement.scrollWidth - innerWidth,
        outside: cards.filter((r) => r.left < -12 || r.right > innerWidth + 12).length,
      }
    })
    expect(extra, `${width}x${height}`).toEqual({ scroll: 0, outside: 0 })
  }
})
