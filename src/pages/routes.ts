import { createElement, lazy, useState, type ComponentType } from 'react'
import { useSession } from '@/store/session'

/* Every page but Home and "not found" loads on demand, so the first load is Home alone. */
function page(load: () => Promise<{ default: ComponentType }>) {
  let Loaded: ComponentType | undefined
  let loading: Promise<void> | undefined
  const preload = () =>
    (loading ??= load().then(
      (module) => void (Loaded = module.default),
      (error) => {
        loading = undefined
        throw error
      },
    ))
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded! })))
  function Page() {
    // Chosen once: swapping the component under a mounted page would reset it.
    const [Chosen] = useState(() => Loaded ?? Lazy)
    return createElement(Chosen)
  }
  return Object.assign(Page, { preload })
}

/** A page that needs the questions waits for them too. */
const withContent = async (load: Promise<{ default: ComponentType }>) => {
  const [module] = await Promise.all([load, import('@/games/content')])
  useSession.getState().dropIfGone()
  return module
}

const Setup = page(() => withContent(import('./Setup')))
const Play = page(() => withContent(import('./Play')))
const Results = page(() => withContent(import('./Results')))
const History = page(() => import('./History'))
const Settings = page(() => import('./Settings'))
const byPath = { setup: Setup, play: Play, results: Results, history: History, settings: Settings }

export { History, Play, Results, Settings, Setup }

/** The page of this address, fetched before the first paint so nothing flashes. */
export const preload = (path: string) =>
  byPath[path.split('/')[1] as keyof typeof byPath]?.preload() ?? Promise.resolve()

/** The other pages, once the first one is up, so that moving between them never waits. */
export const preloadAll = () => Object.values(byPath).forEach((p) => p.preload().catch(() => {}))
