import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { focusMain } from '@/components/focus'
import Curtain from '@/components/stage/Curtain'
import { useShortcuts } from '@/hooks/useShortcuts'
import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'
import { History, Play, Results, Settings, Setup } from '@/pages/routes'
import { play } from '@/lib/audio'
import { useMusic } from '@/lib/music'
import { useSession } from '@/store/session'
import { useSettings } from '@/store/settings'

/* The component gallery exists in development only; a production build drops the import. */
const DevUi = import.meta.env.DEV ? lazy(() => import('@/pages/DevUi')) : null

/** What every change of page does: the curtain opens, with its sound, and a running game pauses. */
function Scene() {
  const { pathname, hash } = useLocation()
  const previous = useRef(pathname)
  useShortcuts()
  // Menus only: during a game people need to hear each other. Muting the sound mutes the music too.
  const { sound, music, volume } = useSettings()
  useMusic(sound && music && volume > 0 && pathname !== '/play', volume)
  useEffect(() => {
    // Leaving /play by any route pauses.
    if (pathname !== '/play') useSession.getState().pause()
    if (previous.current === pathname) return
    previous.current = pathname
    play('navigate')
    if (hash) return
    window.scrollTo(0, 0)
    // Play moves the focus itself, by phase.
    if (pathname !== '/play') focusMain()
  }, [pathname, hash])
  return <Curtain scene={pathname} />
}

export default function App() {
  return (
    <BrowserRouter>
      <Scene />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup/:game" element={<Setup />} />
        <Route path="/play" element={<Play />} />
        <Route path="/results" element={<Results />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        {DevUi && (
          <Route
            path="/dev/ui/*"
            element={
              <Suspense>
                <DevUi />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
