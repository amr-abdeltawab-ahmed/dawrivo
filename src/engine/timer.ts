import type { Timer } from './types'

export const newTimer = (seconds: number): Timer => ({
  totalMs: seconds * 1000,
  leftMs: seconds * 1000,
  runningSince: null,
})

/** Time left comes from the clock, never from counting ticks. */
export function remaining({ leftMs, runningSince }: Timer, now: number): number {
  if (runningSince === null) return leftMs
  return Math.max(0, leftMs - Math.max(0, now - runningSince))
}

export const startTimer = (timer: Timer, now: number): Timer => ({ ...timer, runningSince: now })

export const stopTimer = (timer: Timer, now: number): Timer => ({
  ...timer,
  leftMs: remaining(timer, now),
  runningSince: null,
})
