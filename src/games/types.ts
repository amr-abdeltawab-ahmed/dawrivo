import type { ComponentType } from 'react'
import type { AnswerKind, GameData, Level, Phase } from '@/engine/types'

export interface Media {
  kind: 'image' | 'audio'
  /** In content.json the file's name; in the running app its address. */
  src: string
  alt: string
  credit?: string
}

export interface BaseItem {
  id: string
  level: Level
  category: string
  tags?: string[]
  hint?: string
  media?: Media
}

export interface ChoiceItem extends BaseItem {
  prompt: string
  answer: string
  wrong: [string, string, string]
  fact: string
}

export interface TruthItem extends BaseItem {
  statement: string
  isTrue: boolean
  fact: string
}

export interface ForbiddenItem extends BaseItem {
  word: string
  banned: string[]
}

export interface SongItem extends BaseItem {
  title: string
  artist: string
}

export interface SpeedItem extends BaseItem {
  challenge: string
}

export interface GameModule<Item extends BaseItem = BaseItem> {
  id: string
  name: string
  /** card is the line on the Home card. */
  text: { card: string; rule: string; how: string; steps: string[]; score: string }
  /** The Home card's look: CSS colors, and classes for its text and the shade behind it. */
  card: { background: string; color?: string; ink: string; shade?: string }
  /** How Answers lays out the options. */
  variant: 'list' | 'truth' | 'image'
  answer: AnswerKind
  /** Times offered; one value hides the picker. */
  seconds: number[]
  defaultSeconds: number
  /** Empty until src/games/content.ts is loaded. */
  items: Item[]
  options?(item: Item): string[]
  orderedOptions?: boolean
  correct?(item: Item): string
  judge?: { yes: string; no: string; guesserScores: boolean }
  reveal(item: Item): string
  Stage: ComponentType<{ item: Item; phase: Phase; progress: number }>
  Art: ComponentType
}

export function toGameData<Item extends BaseItem>(game: GameModule<Item>): GameData {
  return {
    id: game.id,
    kind: game.answer,
    seconds: game.defaultSeconds,
    guesserScores: game.judge?.guesserScores ?? false,
    orderedOptions: game.orderedOptions,
    items: game.items.map((item) => ({
      id: item.id,
      level: item.level,
      category: item.category,
      options: game.options?.(item),
      correct: game.correct?.(item),
    })),
  }
}
