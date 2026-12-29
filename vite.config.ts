import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/* The Arabic fonts are on every screen: fetch them with the page, not after the CSS. */
const preloadFonts: Plugin = {
  name: 'preload-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (_, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((file) => /(alexandria|rakkas)-arabic.*\.woff2$/.test(file))
        .map((file) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
          injectTo: 'head' as const,
        })),
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts],
  // Vercel sets VERCEL while it builds.
  define: { 'import.meta.env.ON_VERCEL': JSON.stringify(!!process.env.VERCEL) },
  // The pictures stay files: inlined they would weigh on the first load.
  build: { assetsInlineLimit: (file) => (file.endsWith('.svg') ? false : undefined) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Unit tests live beside the code; e2e/ belongs to Playwright.
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
})
