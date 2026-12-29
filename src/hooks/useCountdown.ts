import { useEffect, useState } from 'react'
import { remaining } from '@/engine/timer'
import { useSession } from '@/store/session'

/** Milliseconds left in the current turn. Ends the turn when they run out. */
export function useCountdown(): number {
  const timer = useSession((s) => s.session?.timer)
  const running = !!timer && timer.runningSince !== null
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!running) return
    // The interval only redraws; the time itself comes from the clock.
    const tick = () => {
      const { session, checkpoint, timeout } = useSession.getState()
      if (session?.phase !== 'play' || session.paused) return
      setNow(Date.now())
      if (remaining(session.timer, Date.now()) <= 0) timeout()
      else checkpoint()
    }
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [running])

  return timer ? remaining(timer, now) : 0
}
