import { shuffle } from '@/lib/random'
import { buildTurns, itemPool, makeTurn } from './queue'
import { award, leaders } from './scoring'
import { newTimer, remaining, startTimer, stopTimer } from './timer'
import type { Entry, GameConfig, GameData, Seen, Session, TurnResult } from './types'

// Every action returns the SAME session when it does not fit, so a double click does nothing.

export function createSession(input: {
  config: GameConfig
  contestants: Entry[]
  games: GameData[]
  seen: Seen
  random: () => number
  now: number
}): Session {
  const { now, random } = input
  // Copied, so that settings changed later cannot reach a running game.
  const config = {
    ...input.config,
    games: [...input.config.games],
    rules: { ...input.config.rules },
    ...(input.config.categories && { categories: [...input.config.categories] }),
  }
  const contestants = input.contestants.map((c) => ({ ...c, score: 0, correct: 0, doubleLeft: true }))
  const turns = buildTurns({ ...input, config, contestants })
  return {
    version: 1,
    id: `${now.toString(36)}-${Math.floor(random() * 1e9).toString(36)}`,
    startedAt: now,
    config,
    contestants,
    turns,
    turn: 0,
    phase: 'ready',
    double: false,
    paused: false,
    timer: newTimer(turns[0].seconds),
    results: [],
  }
}

const can = (s: Session, phase: Session['phase']) => !s.paused && s.phase === phase

export function openCurtain(s: Session, now: number): Session {
  return can(s, 'ready') ? { ...s, phase: 'play', timer: startTimer(s.timer, now) } : s
}

export function toggleDouble(s: Session): Session {
  const turn = s.turns[s.turn]
  const left = s.contestants.find((c) => c.id === turn.contestantId)?.doubleLeft
  return can(s, 'ready') && s.config.rules.doubleCard && left && !turn.tieBreak ? { ...s, double: !s.double } : s
}

/** Shows the item's hint, at the price of this turn's speed bonus. */
export function takeHint(s: Session, now: number): Session {
  if (!can(s, 'play') || s.hint || s.turns[s.turn].kind !== 'choice') return s
  return isOver(s, now) ? timeout(s, now) : { ...s, hint: true }
}

/** Ends the turn and adds the points, once. */
function settle(s: Session, now: number, outcome: Omit<TurnResult, 'points'>): Session {
  const turn = s.turns[s.turn]
  const timer = stopTimer(s.timer, now)
  const withGuesser = outcome.guesserId !== undefined
  const rules = s.hint ? { ...s.config.rules, speedBonus: false } : s.config.rules
  const points = outcome.ok
    ? award({ kind: turn.kind, rules, ...timer, withGuesser, double: s.double })
    : { performer: 0, guesser: 0 }
  const results = [{ gameId: turn.gameId, contestantId: turn.contestantId, points: points.performer }]
  if (outcome.guesserId) {
    results.push({ gameId: turn.gameId, contestantId: outcome.guesserId, points: points.guesser })
  }
  const contestants = s.contestants.map((c) => {
    if (c.id === turn.contestantId) {
      const correct = c.correct + (outcome.ok ? 1 : 0)
      return { ...c, score: c.score + points.performer, correct, doubleLeft: c.doubleLeft && !s.double }
    }
    return c.id === outcome.guesserId ? { ...c, score: c.score + points.guesser } : c
  })
  return {
    ...s,
    phase: 'reveal',
    timer,
    contestants,
    result: { ...outcome, points: points.performer },
    results: [...s.results, ...results],
  }
}

const isOver = (s: Session, now: number) => remaining(s.timer, now) <= 0

export function timeout(s: Session, now: number): Session {
  return can(s, 'play') && isOver(s, now) ? settle(s, now, { ok: false, timedOut: true }) : s
}

export function answer(s: Session, option: string, now: number): Session {
  const turn = s.turns[s.turn]
  if (!can(s, 'play') || turn.kind !== 'choice' || !turn.options.includes(option)) return s
  if (isOver(s, now)) return timeout(s, now)
  return settle(s, now, { ok: option === turn.correct, picked: option, timedOut: false })
}

/**
 * Somebody guessed and the host is about to say who. The clock stops for good: the turn can only end with a
 * name or with "nobody" (judge false), so choosing is free and cannot be used to gain time.
 */
export function claim(s: Session, now: number): Session {
  const turn = s.turns[s.turn]
  if (!can(s, 'play') || s.claimed || turn.kind !== 'judge') return s
  if (s.config.mode !== 'individuals' || !turn.guesserScores) return s
  if (isOver(s, now)) return timeout(s, now)
  return { ...s, claimed: true, timer: stopTimer(s.timer, now) }
}

export function judge(s: Session, input: { ok: boolean; guesserId?: string }, now: number): Session {
  const turn = s.turns[s.turn]
  if (!can(s, 'play') || turn.kind !== 'judge') return s
  if (isOver(s, now)) return timeout(s, now)
  const { ok } = input
  if (!ok || s.config.mode !== 'individuals' || !turn.guesserScores) return settle(s, now, { ok, timedOut: false })
  // Someone else has to have guessed it; "nobody" is judge(false).
  const guesser = s.contestants.find((c) => c.id === input.guesserId && c.id !== turn.contestantId)
  return guesser ? settle(s, now, { ok, guesserId: guesser.id, timedOut: false }) : s
}

function goTo(s: Session, turn: number): Session {
  return {
    ...s,
    turn,
    phase: 'ready',
    double: false,
    hint: false,
    claimed: false,
    result: undefined,
    timer: newTimer(s.turns[turn].seconds),
  }
}

export function next(s: Session): Session {
  if (can(s, 'standings')) return goTo(s, s.turn + 1)
  if (!can(s, 'reveal')) return s
  const following = s.turns[s.turn + 1]
  if (!following) return { ...s, phase: 'finished', double: false }
  const roundOver = following.round !== s.turns[s.turn].round
  return roundOver && s.config.games.length > 1 ? { ...s, phase: 'standings' } : goTo(s, s.turn + 1)
}

export function pause(s: Session, now: number): Session {
  return s.paused || s.phase === 'finished' ? s : { ...s, paused: true, timer: stopTimer(s.timer, now) }
}

export function resume(s: Session, now: number): Session {
  if (!s.paused) return s
  return { ...s, paused: false, timer: s.phase === 'play' && !s.claimed ? startTimer(s.timer, now) : s.timer }
}

/** Manual score change: allowed while paused, never below zero. */
export function adjust(s: Session, input: { contestantId: string; delta: number }): Session {
  const target = s.contestants.find((c) => c.id === input.contestantId)
  if (!target) return s
  const score = Math.max(0, target.score + input.delta)
  if (score === target.score) return s
  return { ...s, contestants: s.contestants.map((c) => (c === target ? { ...c, score } : c)) }
}

/**
 * One choice question for each contestant tied at the top, preferring the session's own games.
 * Returns the same session when there is no tie or no unused question is left.
 */
export function startTieBreak(s: Session, input: { games: GameData[]; seen: Seen; random: () => number }): Session {
  const tied = leaders(s.contestants)
  if (s.phase !== 'finished' || tied.length < 2) return s
  const { seen, random } = input
  const own = (game: GameData) => Number(s.config.games.includes(game.id))
  const pool = shuffle(input.games, random)
    .filter((game) => game.kind === 'choice')
    .sort((a, b) => own(b) - own(a))
    .flatMap((game) =>
      itemPool(game, seen, random)
        .filter((item) => !s.turns.some((t) => t.gameId === game.id && t.itemId === item.id))
        .map((item) => ({ game, item })),
    )
  if (pool.length < tied.length) return s
  const round = s.turns[s.turns.length - 1].round + 1
  // A session of judged games only has no choice time of its own.
  const chosen = s.turns.find((t) => t.kind === 'choice')?.seconds
  const added = tied.map((contestant, i) => {
    const { game, item } = pool[i]
    const turn = makeTurn(game, item, { round, contestant, seconds: chosen ?? game.seconds, random })
    return { ...turn, tieBreak: true }
  })
  return goTo({ ...s, turns: [...s.turns, ...added] }, s.turns.length)
}
