export type Mode = 'teams' | 'individuals'
export type Level = 1 | 2 | 3
export type AnswerKind = 'choice' | 'judge'
export type Phase = 'ready' | 'play' | 'reveal' | 'standings' | 'finished'

export interface Player {
  id: string
  name: string
}

/** A team before the game: in individual mode, one person. */
export interface Entry {
  id: string
  name: string
  color: number
  players: Player[]
}

export interface Contestant extends Entry {
  score: number
  correct: number
  doubleLeft: boolean
}

export interface ScoringRules {
  correct: 50 | 100 | 200
  speedBonus: boolean
  doubleCard: boolean
}

export interface GameConfig {
  mode: Mode
  games: string[]
  rounds: number
  /** Choice games, or the judged game when it is played alone. */
  seconds: number
  rules: ScoringRules
  level?: Level
  categories?: string[]
}

/** What the engine needs to know about one game. */
export interface GameData {
  id: string
  kind: AnswerKind
  /** Default time, used by judged games in a party. */
  seconds: number
  guesserScores: boolean
  orderedOptions?: boolean
  items: { id: string; level?: Level; category?: string; options?: string[]; correct?: string }[]
}

/** Item ids already played, per game, oldest first. */
export type Seen = Record<string, string[]>

export interface Turn {
  round: number
  gameId: string
  contestantId: string
  playerId?: string
  itemId: string
  options: string[]
  correct?: string
  kind: AnswerKind
  seconds: number
  guesserScores: boolean
  tieBreak?: boolean
}

export interface TurnResult {
  ok: boolean
  picked?: string
  timedOut: boolean
  /** The performer's points. */
  points: number
  guesserId?: string
}

export interface Timer {
  totalMs: number
  leftMs: number
  runningSince: number | null
}

export interface Session {
  version: 1
  id: string
  startedAt: number
  config: GameConfig
  contestants: Contestant[]
  turns: Turn[]
  turn: number
  phase: Phase
  double: boolean
  /** This turn's hint was shown: no speed bonus for it. */
  hint?: boolean
  paused: boolean
  /** The host is choosing who guessed; the clock stays stopped. */
  claimed?: boolean
  timer: Timer
  result?: TurnResult
  /** Every award, so points per game can be added up. */
  results: { gameId: string; contestantId: string; points: number }[]
}
