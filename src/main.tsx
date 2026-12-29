import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/App'
import ErrorBoundary from '@/components/ErrorBoundary'
import { preload, preloadAll } from '@/pages/routes'
import { useSettings } from '@/store/settings'
import './index.css'

// Before the first paint, so a calm or TV screen never flashes the other look.
function dress({ motion, tv }: { motion: boolean; tv: boolean }) {
  document.documentElement.classList.toggle('calm', !motion)
  document.documentElement.classList.toggle('tv', tv)
}
dress(useSettings.getState())
useSettings.subscribe(dress)

function start() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  )
  window.addEventListener('load', () => setTimeout(preloadAll, 1000), { once: true })
  // A blocked or missing script must never disturb the game.
  if (import.meta.env.ON_VERCEL) import('@/lib/vercel').catch(() => {})
}

// A page opened by its address is fetched first. If that fails, the app shows the error itself.
void preload(window.location.pathname).then(start, start)
