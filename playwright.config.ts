import { defineConfig, devices } from '@playwright/test'

const port = 47613
// /dev pages exist only on the dev server.
const devPort = 47614
const size = (width: number, height: number) => ({
  name: `${width}x${height}`,
  testIgnore: 'dev.spec.ts',
  use: { ...devices['Desktop Chrome'], viewport: { width, height } },
})

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.tmp/e2e',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, locale: 'ar-EG' },
  projects: [
    size(390, 844),
    size(1440, 900),
    size(1920, 1080),
    {
      name: 'dev',
      testMatch: 'dev.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${devPort}` },
    },
  ],
  webServer: [
    {
      command: `pnpm build && pnpm exec vite preview --port ${port} --strictPort`,
      url: `http://localhost:${port}`,
      reuseExistingServer: false,
    },
    {
      command: `pnpm exec vite --port ${devPort} --strictPort`,
      url: `http://localhost:${devPort}`,
      reuseExistingServer: false,
    },
  ],
})
