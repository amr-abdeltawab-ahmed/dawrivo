import { cleanup, renderHook, act } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { games } from '@/games'
import type { BaseItem, GameModule } from '@/games/types'
import { useCountdown } from '@/hooks/useCountdown'
import { useHistory, useSeen } from './history'
import { useSession } from './session'
import { useSettings } from './settings'
import { cleanContestants, roundChoice, useSetup } from './setup'

const fake: GameModule = {
  id: 'fake',
  name: 'Fake',
  text: { card: '', rule: '', how: '', steps: [], score: '' },
  card: { background: '', ink: '' },
  variant: 'list',
  answer: 'choice',
  seconds: [15, 20, 30],
  defaultSeconds: 20,
  items: Array.from({ length: 12 }, (_, i): BaseItem => ({ id: `q${i}`, level: 1, category: 'x' })),
  options: () => ['yes', 'b', 'c', 'd'],
  correct: () => 'yes',
  reveal: () => '',
  Stage: () => null,
  Art: () => null,
}
games.push(fake)

const stores = [useSession, useSetup, useSettings, useHistory, useSeen]
const initial = stores.map((store) => store.getState())
const state = () => useSession.getState()
const session = () => state().session!
const later = (ms: number) => vi.setSystemTime(Date.now() + ms)

/** What a page reload does: memory is gone, storage stays. */
async function reload() {
  const saved = { ...localStorage }
  useSession.setState({ session: null })
  Object.assign(localStorage, saved)
  await useSession.persist.rehydrate()
}

beforeEach(() => {
  vi.useFakeTimers({ now: 1_000_000 })
  stores.forEach((store, i) => (store.setState as (state: unknown, replace: true) => void)(initial[i], true))
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('a reload mid-question comes back paused with the same options and time (D4)', async () => {
  state().start(['fake'])
  state().openCurtain()
  later(6000)
  window.dispatchEvent(new Event('pagehide'))
  const before = session()
  later(3_600_000)
  await reload()
  expect(session()).toEqual(before)
  expect(session()).toMatchObject({ paused: true, phase: 'play', timer: { leftMs: 14_000, runningSince: null } })
})

test('after a crash at most the last 5 seconds come back', async () => {
  state().start(['fake'])
  state().openCurtain()
  renderHook(() => useCountdown())
  act(() => void vi.advanceTimersByTime(12_000))
  cleanup()
  later(60_000)
  await reload()
  expect(session()).toMatchObject({ paused: true, timer: { leftMs: 10_000 } })
})

test('leaving from the pause menu keeps the game (D12)', async () => {
  state().start(['fake'])
  state().openCurtain()
  state().answer('yes')
  state().pause()
  await reload()
  state().resume()
  state().next()
  expect(session()).toMatchObject({ turn: 1, phase: 'ready' })
  expect(session().contestants[0].score).toBe(200)
})

test('a hidden tab is paused and gains no time (D8)', () => {
  state().start(['fake'])
  state().openCurtain()
  later(4000)
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  later(60_000)
  expect(session()).toMatchObject({ paused: true, timer: { leftMs: 16_000, runningSince: null } })
})

test('the countdown ends the turn, once', () => {
  state().start(['fake'])
  state().openCurtain()
  const timeout = vi.spyOn(state(), 'timeout')
  useSession.setState({ timeout })
  const { result } = renderHook(() => useCountdown())
  act(() => void vi.advanceTimersByTime(5000))
  expect(result.current).toBe(15_000)
  act(() => void vi.advanceTimersByTime(30_000))
  expect(result.current).toBe(0)
  expect(timeout).toHaveBeenCalledTimes(1)
  expect(session().result?.timedOut).toBe(true)
})

test('changing settings during a game does not change it (D1)', () => {
  useSetup.getState().update({ seconds: 30 })
  state().start(['fake'])
  state().openCurtain()
  useSetup.getState().update({ seconds: 15, rules: { correct: 200, speedBonus: false, doubleCard: false } })
  later(16_000)
  state().answer('yes')
  expect(session().timer.totalMs).toBe(30_000)
  expect(session().result?.points).toBe(150)
})

test('the next game brings questions not seen yet (D10)', () => {
  const played: string[] = []
  for (let game = 0; game < 3; game++) {
    state().start(['fake'])
    while (session().phase !== 'finished') {
      played.push(session().turns[session().turn].itemId)
      state().openCurtain()
      state().answer('yes')
      state().next()
    }
  }
  expect(new Set(played).size).toBe(12)
})

test('one history record per game, updated after a tie-break', () => {
  useSetup.getState().update({ rounds: 1 })
  const finish = (answers: string[]) => {
    for (const option of answers) {
      state().openCurtain()
      state().answer(option)
      state().next()
    }
  }
  state().start(['fake'])
  finish(['yes', 'yes'])
  expect(useHistory.getState().records).toHaveLength(1)
  state().tieBreak()
  finish(['yes', 'b'])
  const { records } = useHistory.getState()
  expect(records).toHaveLength(1)
  expect(records[0].standings.map((s) => s.score)).toEqual([400, 200])
})

test('a saved game with a missing item is dropped', async () => {
  state().start(['fake'])
  const saved = JSON.parse(localStorage.getItem('dawrivo:session')!)
  saved.state.session.turns[0].itemId = 'gone'
  localStorage.setItem('dawrivo:session', JSON.stringify(saved))
  await reload()
  state().dropIfGone()
  expect(state().session).toBeNull()
})

test.each(['{oops', '{"version":0,"state":{"records":[{}]}}', '{"version":1,"state":{"records":7}}'])(
  'corrupt or old data is dropped: %s',
  async (raw) => {
    localStorage.setItem('dawrivo:history', raw)
    await useHistory.persist.rehydrate()
    expect(useHistory.getState().records).toEqual([])
  },
)

test('the game plays with storage blocked', () => {
  const blocked = () => {
    throw new Error('blocked')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  expect(state().start(['fake'])).toBe(true)
  state().openCurtain()
  state().answer('yes')
  expect(session().phase).toBe('reveal')
})

test('blank and repeated names get free defaults', () => {
  const setup = useSetup.getState
  const [a, b] = setup().teams
  setup().rename(a.id, b.name)
  expect(cleanContestants(setup()).map((c) => c.name)).toEqual(['فريق البلكونة', 'فريق الكنبة'])
  setup().update({ mode: 'individuals' })
  setup().add()
  setup().rename(setup().individuals[0].id, 'لاعب ١')
  expect(cleanContestants(setup()).map((c) => c.name)).toEqual(['لاعب ١', 'لاعب ٢', 'لاعب ٣'])
})

test('a filter limits the rounds and the items, is frozen, and survives a rematch', () => {
  const mixed = fake.items
  fake.items = mixed.map((item, i): BaseItem => ({ ...item, level: i < 4 ? 1 : 2, category: i < 8 ? 'x' : 'y' }))
  useSetup.getState().update({ level: 1, rounds: 3 })
  expect(roundChoice(useSetup.getState(), ['fake'])).toEqual({ options: [1, 2], value: 2 })
  useSetup.getState().update({ categories: { fake: ['y'] } })
  expect(state().start(['fake'])).toBe(false)

  useSetup.getState().update({ level: 2, categories: { fake: ['y'] } })
  expect(state().start(['fake'])).toBe(true)
  useSetup.getState().update({ level: 0, categories: {} })
  state().rematch()
  expect(session().config).toMatchObject({ level: 2, categories: ['y'] })
  expect(session().turns.every((t) => Number(t.itemId.slice(1)) >= 8)).toBe(true)
  fake.items = mixed
})

test('a hint stays after a reload', async () => {
  state().start(['fake'])
  state().openCurtain()
  state().takeHint()
  await reload()
  expect(session().hint).toBe(true)
})

test('a party of 4 teams over 7 games ends with one history record', () => {
  const ids = Array.from({ length: 7 }, (_, i) => `party${i}`)
  games.push(...ids.map((id) => ({ ...fake, id })))
  useSetup.getState().add()
  useSetup.getState().add()
  useSetup.getState().update({ partyRounds: 7 })
  expect(state().start(ids)).toBe(true)
  const items: string[] = []
  while (session().phase !== 'finished') {
    if (session().phase === 'ready') {
      const { gameId, itemId } = session().turns[session().turn]
      items.push(`${gameId}/${itemId}`)
      state().openCurtain()
      state().answer('yes')
    }
    state().next()
  }
  games.splice(1)
  expect(new Set(items).size).toBe(28)
  expect(useHistory.getState().records).toHaveLength(1)
  expect(useHistory.getState().records[0].standings.map((s) => [s.score, s.correct])).toEqual(Array(4).fill([1400, 7]))
})
