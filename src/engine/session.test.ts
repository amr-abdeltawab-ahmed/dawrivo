import { expect, test } from 'vitest'
import { roundOptions } from './queue'
import { leaders, ranking } from './scoring'
import * as engine from './session'
import { remaining } from './timer'
import type { Entry, GameConfig, GameData, Mode, Seen, Session } from './types'

const T0 = 1_000_000

function seeded(seed = 1) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

const fake = (id: string, kind: GameData['kind'] = 'choice', count = 12): GameData => ({
  id,
  kind,
  seconds: kind === 'choice' ? 20 : 45,
  guesserScores: kind === 'judge',
  items: Array.from({ length: count }, (_, i) => ({
    id: `${id}-${i}`,
    ...(kind === 'choice' && { options: ['yes', 'b', 'c', 'd'], correct: 'yes' }),
  })),
})

const people = (n: number): Entry[] =>
  Array.from({ length: n }, (_, i) => ({ id: `c${i}`, name: `C${i}`, color: i, players: [] }))

function start(
  games: GameData[] = [fake('quiz')],
  { n = 2, rounds = 3, mode = 'teams' as Mode, seen = {} as Seen } = {},
) {
  const config: GameConfig = {
    mode,
    games: games.map((g) => g.id),
    rounds,
    seconds: 20,
    rules: { correct: 100, speedBonus: true, doubleCard: true },
  }
  return engine.createSession({ config, contestants: people(n), games, seen, random: seeded(), now: T0 })
}

/** Opens the curtain and answers after `after` seconds. */
function play(s: Session, ok = true, after = 0) {
  return engine.answer(engine.openCurtain(s, T0), ok ? 'yes' : 'b', T0 + after * 1000)
}

test.each([
  [0, 200],
  [7.2, 160],
  [10, 150],
  [19.99, 100],
])('answered after %s seconds of 20 scores %s', (after, points) => {
  expect(play(start(), true, after).result?.points).toBe(points)
})

test.each([
  [50 as const, 160],
  [200 as const, 640],
])('the %s setting scales the bonus and the double', (correct, points) => {
  const s = start()
  s.config.rules.correct = correct
  expect(play(engine.toggleDouble(s), true, 7.2).result?.points).toBe(points)
})

test('the double card is used up by a wrong answer', () => {
  let s = play(engine.toggleDouble(start([fake('quiz')], { rounds: 2 })), false)
  expect(s.contestants[0]).toMatchObject({ score: 0, doubleLeft: false })
  s = engine.next(play(engine.next(s)))
  expect(s.contestants[s.turn % 2].id).toBe('c0')
  expect(engine.toggleDouble(s)).toBe(s)
})

test.each([
  [100 as const, 100, 50],
  [200 as const, 200, 100],
])('setting %s: a double never reaches the guesser', (correct, performer, guesser) => {
  const s = start([fake('act', 'judge')], { mode: 'individuals', n: 3 })
  s.config.rules.correct = correct
  const open = engine.openCurtain(engine.toggleDouble(s), T0)
  expect(engine.judge(open, { ok: true }, T0)).toBe(open)
  expect(engine.judge(open, { ok: true, guesserId: 'c0' }, T0)).toBe(open)
  const done = engine.judge(open, { ok: true, guesserId: 'c2' }, T0)
  expect(done.contestants.map((c) => c.score)).toEqual([performer * 2, 0, guesser])
  expect(done.contestants.map((c) => c.correct)).toEqual([1, 0, 0])
  expect(done.results.map((r) => r.points)).toEqual([performer * 2, guesser])
})

test('a judged team turn is worth 150', () => {
  const s = engine.openCurtain(start([fake('act', 'judge')]), T0)
  expect(engine.judge(s, { ok: true }, T0 + 1000).result?.points).toBe(150)
})

test('choosing who guessed stops the clock for good', () => {
  const judged = [fake('act', 'judge')]
  const team = engine.openCurtain(start(judged), T0)
  expect(engine.claim(team, T0)).toBe(team)
  const open = engine.openCurtain(start(judged, { mode: 'individuals', n: 3 }), T0)
  const claimed = engine.claim(open, T0 + 5000)
  expect(claimed.timer).toMatchObject({ leftMs: 15_000, runningSince: null })
  expect(engine.claim(claimed, T0 + 6000)).toBe(claimed)
  // Neither waiting nor a pause and resume gets the clock going again.
  const back = engine.resume(engine.pause(claimed, T0 + 9000), T0 + 10_000)
  expect(back.timer).toMatchObject({ leftMs: 15_000, runningSince: null })
  expect(engine.timeout(back, T0 + 60_000)).toBe(back)
  const done = engine.judge(back, { ok: true, guesserId: 'c1' }, T0 + 60_000)
  expect(done.contestants.map((c) => c.score)).toEqual([100, 50, 0])
  expect(engine.next(done).claimed).toBe(false)
  expect(engine.judge(claimed, { ok: false }, T0 + 60_000).result).toMatchObject({ ok: false, points: 0 })
})

test('actions in the wrong phase return the same session', () => {
  const ready = start()
  expect(engine.answer(ready, 'yes', T0)).toBe(ready)
  expect(engine.timeout(ready, T0 + 60_000)).toBe(ready)
  expect(engine.next(ready)).toBe(ready)
  expect(engine.resume(ready, T0)).toBe(ready)
  const open = engine.openCurtain(ready, T0)
  expect(engine.openCurtain(open, T0)).toBe(open)
  expect(engine.toggleDouble(open)).toBe(open)
  expect(engine.judge(open, { ok: true }, T0)).toBe(open)
  const done = engine.answer(open, 'yes', T0)
  expect(engine.answer(done, 'yes', T0)).toBe(done)
})

test('nothing but resume and a manual change works while paused (D3)', () => {
  for (const s of [start(), engine.openCurtain(start(), T0), play(start())]) {
    const paused = engine.pause(s, T0)
    expect(engine.openCurtain(paused, T0)).toBe(paused)
    expect(engine.toggleDouble(paused)).toBe(paused)
    expect(engine.answer(paused, 'yes', T0)).toBe(paused)
    expect(engine.timeout(paused, T0 + 60_000)).toBe(paused)
    expect(engine.next(paused)).toBe(paused)
    expect(engine.pause(paused, T0)).toBe(paused)
  }
  const paused = engine.pause(start(), T0)
  const up = engine.adjust(paused, { contestantId: 'c0', delta: 50 })
  expect(up.contestants[0].score).toBe(50)
  expect(engine.adjust(up, { contestantId: 'c0', delta: -500 }).contestants[0].score).toBe(0)
  expect(engine.adjust(paused, { contestantId: 'c0', delta: -50 })).toBe(paused)
})

test('time out happens once, and a late answer counts as one', () => {
  const open = engine.openCurtain(start(), T0)
  expect(engine.timeout(open, T0 + 19_999)).toBe(open)
  const out = engine.timeout(open, T0 + 20_000)
  expect(out.result).toMatchObject({ timedOut: true, points: 0 })
  expect(engine.timeout(out, T0 + 30_000)).toBe(out)
  expect(out.results).toHaveLength(1)
  expect(engine.answer(open, 'yes', T0 + 20_500).result).toEqual({ ok: false, timedOut: true, points: 0 })
})

test('an hour of pause loses no time', () => {
  const paused = engine.pause(engine.openCurtain(start(), T0), T0 + 5000)
  const back = engine.resume(paused, T0 + 3_605_000)
  expect(remaining(back.timer, T0 + 3_606_000)).toBe(14_000)
})

test('time passes by the clock even when nothing ticks (D8)', () => {
  const open = engine.openCurtain(start(), T0)
  expect(remaining(open.timer, T0 + 12_000)).toBe(8000)
  expect(engine.answer(open, 'yes', T0 + 25_000).result?.timedOut).toBe(true)
})

test('rules and time are copied at the start (D1)', () => {
  const config: GameConfig = {
    mode: 'teams',
    games: ['quiz'],
    rounds: 1,
    seconds: 30,
    rules: { correct: 100, speedBonus: true, doubleCard: true },
  }
  const input = { config, contestants: people(2), games: [fake('quiz')], seen: {}, random: seeded(), now: T0 }
  const open = engine.openCurtain(engine.createSession(input), T0)
  Object.assign(config, { seconds: 15 })
  config.rules.correct = 200
  expect(open.config.seconds).toBe(30)
  expect(engine.answer(open, 'yes', T0 + 16_000).result?.points).toBe(150)
})

test('seen items wait until the pool runs out, oldest first (D10)', () => {
  const game = fake('quiz', 'choice', 6)
  const seen = { quiz: ['quiz-3', 'quiz-0', 'quiz-5', 'quiz-1'] }
  const ids = start([game], { rounds: 3, seen }).turns.map((t) => t.itemId)
  expect(ids.slice(0, 2).sort()).toEqual(['quiz-2', 'quiz-4'])
  expect(ids.slice(2)).toEqual(seen.quiz)
})

test('a party of 4, 7 rounds and 7 games', () => {
  const games = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id, i) => fake(id, i > 3 ? 'judge' : 'choice'))
  let s = start(games, { n: 4, rounds: 7 })
  expect(new Set(s.turns.map((t) => t.itemId)).size).toBe(28)
  expect(new Set(s.turns.map((t) => t.gameId)).size).toBe(7)
  expect(s.turns.every((t) => t.seconds === (t.kind === 'choice' ? 20 : 45))).toBe(true)
  let standings = 0
  while (s.phase !== 'finished') {
    if (s.phase === 'standings') standings++
    if (s.phase === 'ready') {
      s = engine.openCurtain(s, T0)
      s = s.turns[s.turn].kind === 'choice' ? engine.answer(s, 'yes', T0) : engine.judge(s, { ok: true }, T0)
    }
    s = engine.next(s)
  }
  expect(standings).toBe(6)
  // 4 choice rounds at 200 and 3 judged ones at 150.
  expect(s.contestants.map((c) => [c.score, c.correct])).toEqual(Array(4).fill([1250, 7]))
  const inGame = s.results.filter((r) => r.contestantId === 'c0' && r.gameId === s.turns[0].gameId)
  expect(inGame.map((r) => r.points)).toEqual([s.turns[0].kind === 'choice' ? 200 : 150])
})

test('players rotate by round', () => {
  const contestants = people(2)
  contestants[0].players = [
    { id: 'p', name: 'P' },
    { id: 'q', name: 'Q' },
  ]
  const s = start()
  const turns = engine.createSession({
    config: s.config,
    contestants,
    games: [fake('quiz')],
    seen: {},
    random: seeded(),
    now: T0,
  }).turns
  expect(turns.filter((t) => t.contestantId === 'c0').map((t) => t.playerId)).toEqual(['p', 'q', 'p'])
})

test.each([
  [false, 2, [12], [1, 2, 3]],
  [false, 4, [6], [1]],
  [false, 4, [3], []],
  [true, 4, [12, 12, 12, 12, 12, 12, 12], [3, 5, 7]],
  // 5 rounds of 2 games may give either one 3 rounds.
  [true, 4, [12, 8], [3]],
  // Fewer rounds than games: any game may be drawn, so each needs a full round.
  [true, 4, [12, 12, 3, 12, 12, 12, 12], []],
])('rounds offered (party %s, %s contestants, %s items)', (party, contestants, items, expected) => {
  expect(roundOptions({ party, contestants, items })).toEqual(expected)
})

test('tie-break: only the tied, repeated until decided', () => {
  const games = [fake('quiz')]
  let s = start(games, { n: 4, rounds: 1 })
  for (const ok of [true, true, false, true]) s = engine.next(play(s, ok))
  expect(leaders(s.contestants).map((c) => c.id)).toEqual(['c0', 'c1', 'c3'])
  expect(ranking(s.contestants).map((c) => c.rank)).toEqual([1, 1, 1, 4])

  const input = { games, seen: {}, random: seeded(2) }
  s = engine.startTieBreak(s, input)
  const added = s.turns.slice(s.turn)
  expect(added.map((t) => t.contestantId)).toEqual(['c0', 'c1', 'c3'])
  expect(new Set(s.turns.map((t) => t.itemId)).size).toBe(7)
  expect(engine.toggleDouble(s)).toBe(s)
  for (const ok of [true, false, true]) s = engine.next(play(s, ok))
  expect(s.phase).toBe('finished')

  s = engine.startTieBreak(s, input)
  expect(s.turns.slice(s.turn).map((t) => t.contestantId)).toEqual(['c0', 'c3'])
  for (const ok of [false, true]) s = engine.next(play(s, ok))
  expect(leaders(s.contestants).map((c) => c.id)).toEqual(['c3'])
  expect(engine.startTieBreak(s, input)).toBe(s)
})

test('tie-break: normal points with the speed bonus, so the faster right answer wins', () => {
  const games = [fake('quiz')]
  let s = start(games, { rounds: 1 })
  for (let turn = 0; turn < 2; turn++) s = engine.next(play(s))
  s = engine.startTieBreak(s, { games, seen: {}, random: seeded(2) })
  // Nobody has used the double card, and it still cannot be played here.
  expect(s.contestants.every((c) => c.doubleLeft)).toBe(true)
  for (const [after, points] of [
    [10, 150],
    [7.2, 160],
  ]) {
    expect(engine.toggleDouble(s)).toBe(s)
    s = play(s, true, after)
    expect(s.result?.points).toBe(points)
    s = engine.next(s)
  }
  expect(s.contestants.map((c) => c.score)).toEqual([350, 360])
  expect(leaders(s.contestants).map((c) => c.id)).toEqual(['c1'])
})

test('the level and categories limit what is played, but not the tie-break', () => {
  const game = fake('quiz')
  game.items = game.items.map((item, i) => ({ ...item, level: i < 4 ? 1 : 3, category: i % 2 ? 'b' : 'a' }))
  const config: GameConfig = {
    mode: 'teams',
    games: ['quiz'],
    rounds: 1,
    seconds: 20,
    rules: { correct: 100, speedBonus: true, doubleCard: true },
    level: 1,
    categories: ['a'],
  }
  const input = { config, contestants: people(2), games: [game], seen: {}, random: seeded(), now: T0 }
  let s = engine.createSession(input)
  expect(s.turns.map((t) => t.itemId).sort()).toEqual(['quiz-0', 'quiz-2'])
  expect(() => engine.createSession({ ...input, config: { ...config, rounds: 2 } })).toThrow('Not enough items')
  for (let turn = 0; turn < 2; turn++) s = engine.next(play(s, false))
  // Both filtered items are used up, so the tie-break has to come from outside the filter.
  expect(engine.startTieBreak(s, { games: [game], seen: {}, random: seeded() }).turns).toHaveLength(4)
})

test('a hint costs the speed bonus, once, for this turn only', () => {
  const ready = start()
  expect(engine.takeHint(ready, T0)).toBe(ready)
  const hinted = engine.takeHint(engine.openCurtain(ready, T0), T0)
  expect(hinted.hint).toBe(true)
  expect(engine.takeHint(hinted, T0)).toBe(hinted)
  const answered = engine.answer(hinted, 'yes', T0)
  expect(answered.result?.points).toBe(100)
  const following = engine.next(answered)
  expect(following.hint).toBe(false)
  expect(play(following).result?.points).toBe(200)
})
