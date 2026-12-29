import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ranking } from '@/engine/scoring'
import * as engine from '@/engine/session'
import { remaining } from '@/engine/timer'
import type { Entry, GameConfig, Session } from '@/engine/types'
import { games, getGame } from '@/games'
import { toGameData } from '@/games/types'
import { persisted } from '@/lib/storage'
import { useHistory, useSeen } from './history'
import { cleanContestants, filterOf, roundChoice, secondsChoice, useSetup } from './setup'

/** How much running time a crash can give back. */
const CHECKPOINT_MS = 5000

interface SessionStore {
  session: Session | null
  /** Starts from the setup store. False when no round count fits these games. */
  start(gameIds: string[]): boolean
  /** Same contestants and settings, new questions. Also "restart" in the pause menu. */
  rematch(): void
  discard(): void
  /** Drops a saved game whose items no longer exist. Called once the content is loaded. */
  dropIfGone(): void
  openCurtain(): void
  toggleDouble(): void
  takeHint(): void
  answer(option: string): void
  judge(ok: boolean, guesserId?: string): void
  timeout(): void
  /** Stops the clock while the host picks who guessed. */
  claim(): void
  next(): void
  pause(): void
  resume(): void
  adjust(contestantId: string, delta: number): void
  tieBreak(): void
  /** Saves the time left now and then while running; called by useCountdown. */
  checkpoint(): void
}

function newSession(config: GameConfig, contestants: Entry[]) {
  return engine.createSession({
    config,
    contestants,
    games: config.games.map((id) => toGameData(getGame(id)!)),
    seen: useSeen.getState().seen,
    random: Math.random,
    now: Date.now(),
  })
}

function record(s: Session) {
  useHistory.getState().save({
    id: s.id,
    finishedAt: Date.now(),
    games: s.config.games,
    mode: s.config.mode,
    standings: ranking(s.contestants).map(({ name, color, score, correct }) => ({ name, color, score, correct })),
  })
}

const hasItems = (s: Session) => s.turns.every((t) => getGame(t.gameId)?.items.some((item) => item.id === t.itemId))

/** A saved game comes back paused, or not at all if it is damaged or its games are gone. */
function restore(s: Session | null | undefined): Session | null {
  if (!s) return null
  const known =
    s.version === 1 &&
    ['ready', 'play', 'reveal', 'standings', 'finished'].includes(s.phase) &&
    typeof s.timer.leftMs === 'number' &&
    Array.isArray(s.results) &&
    s.config.games.every(getGame) &&
    !!s.turns[s.turn] &&
    s.turns.every((t) => getGame(t.gameId) && s.contestants.some((c) => c.id === t.contestantId))
  if (!known) return null
  // leftMs is the last checkpoint: the time the app was closed is not counted.
  return { ...s, paused: s.phase !== 'finished', timer: { ...s.timer, runningSince: null } }
}

export const useSession = create<SessionStore>()(
  persist(
    (set, get) => {
      const apply = (action: (s: Session) => Session) => {
        const before = get().session
        if (!before) return
        const session = action(before)
        if (session === before) return
        set({ session })
        if (session.phase === 'finished') record(session)
      }
      return {
        session: null,
        start: (gameIds) => {
          const setup = useSetup.getState()
          const rounds = roundChoice(setup, gameIds).value
          if (!rounds) return false
          const { mode, rules } = setup
          const seconds = secondsChoice(setup, gameIds)
          const config = { mode, games: gameIds, rounds, seconds, rules, ...filterOf(setup, gameIds) }
          set({ session: newSession(config, cleanContestants(setup)) })
          return true
        },
        rematch: () => {
          const s = get().session
          if (!s) return
          const entries = s.contestants.map(({ id, name, color, players }) => ({ id, name, color, players }))
          set({ session: newSession(s.config, entries) })
        },
        discard: () => set({ session: null }),
        dropIfGone: () => {
          const s = get().session
          if (s && !hasItems(s)) set({ session: null })
        },
        openCurtain: () =>
          apply((s) => {
            const opened = engine.openCurtain(s, Date.now())
            if (opened !== s) useSeen.getState().mark(s.turns[s.turn].gameId, s.turns[s.turn].itemId)
            return opened
          }),
        toggleDouble: () => apply(engine.toggleDouble),
        takeHint: () => apply((s) => engine.takeHint(s, Date.now())),
        answer: (option) => apply((s) => engine.answer(s, option, Date.now())),
        judge: (ok, guesserId) => apply((s) => engine.judge(s, { ok, guesserId }, Date.now())),
        timeout: () => apply((s) => engine.timeout(s, Date.now())),
        claim: () => apply((s) => engine.claim(s, Date.now())),
        next: () => apply(engine.next),
        pause: () => apply((s) => engine.pause(s, Date.now())),
        resume: () => apply((s) => engine.resume(s, Date.now())),
        adjust: (contestantId, delta) => apply((s) => engine.adjust(s, { contestantId, delta })),
        tieBreak: () =>
          apply((s) =>
            engine.startTieBreak(s, {
              games: games.map((game) => toGameData(game)),
              seen: useSeen.getState().seen,
              random: Math.random,
            }),
          ),
        checkpoint: () =>
          apply((s) => {
            const now = Date.now()
            const { runningSince } = s.timer
            if (runningSince === null || now - runningSince < CHECKPOINT_MS) return s
            return { ...s, timer: { ...s.timer, leftMs: remaining(s.timer, now), runningSince: now } }
          }),
      }
    },
    persisted<SessionStore>('session', (saved) => ({ session: restore(saved.session) })),
  ),
)

// A hidden or closing page freezes the running time.
const freeze = () => useSession.getState().pause()
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') freeze()
})
window.addEventListener('pagehide', freeze)
