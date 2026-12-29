import { useEffect } from 'react'

/** Keeps the screen on, where the browser can. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return
    let lock: WakeLockSentinel | undefined
    let gone = false
    // The browser drops the lock when the page is hidden, so it is asked for again on return.
    const ask = async () => {
      try {
        if (document.visibilityState !== 'visible') return
        lock = await navigator.wakeLock.request('screen')
        if (gone) await lock.release()
      } catch {
        // A screen that dims does not stop the game.
      }
    }
    void ask()
    document.addEventListener('visibilitychange', ask)
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', ask)
      lock?.release().catch(() => {})
    }
  }, [on])
}
