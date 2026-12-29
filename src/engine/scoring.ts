import type { AnswerKind, Contestant, ScoringRules } from './types'

export const speedBonus = (leftMs: number, totalMs: number) => Math.round(Math.min(1, leftMs / totalMs) * 10) * 10

/** Points of a right turn. The 50/100/200 setting scales every award equally. */
export function award(turn: {
  kind: AnswerKind
  rules: ScoringRules
  leftMs: number
  totalMs: number
  withGuesser: boolean
  double: boolean
}): { performer: number; guesser: number } {
  const { kind, rules, withGuesser } = turn
  const scale = rules.correct / 100
  const base =
    kind === 'choice' ? 100 + (rules.speedBonus ? speedBonus(turn.leftMs, turn.totalMs) : 0) : withGuesser ? 100 : 150
  return { performer: base * scale * (turn.double ? 2 : 1), guesser: withGuesser ? 50 * scale : 0 }
}

/** Best first. Equal scores share a rank. */
export function ranking<T extends { score: number }>(contestants: T[]): (T & { rank: number })[] {
  const sorted = [...contestants].sort((a, b) => b.score - a.score)
  return sorted.map((c) => ({ ...c, rank: sorted.findIndex((other) => other.score === c.score) + 1 }))
}

/** Everyone sharing the top score: more than one means a tie. */
export function leaders(contestants: Contestant[]): Contestant[] {
  const top = Math.max(...contestants.map((c) => c.score))
  return contestants.filter((c) => c.score === top)
}
