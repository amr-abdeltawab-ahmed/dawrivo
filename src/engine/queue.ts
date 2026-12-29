import { shuffle } from '@/lib/random'
import type { Entry, GameConfig, GameData, Seen, Turn } from './types'

/** Unseen items first in random order, then the seen ones, the longest ago first. */
export function itemPool(game: GameData, seen: Seen, random: () => number): GameData['items'] {
  const order = seen[game.id] ?? []
  const fresh = game.items.filter((item) => !order.includes(item.id))
  const old = game.items.filter((item) => order.includes(item.id))
  return [...shuffle(fresh, random), ...old.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))]
}

/** Whether the setup's level and categories allow an item. */
export const allows = (
  { level, categories }: Pick<GameConfig, 'level' | 'categories'>,
  item: GameData['items'][number],
) => (!level || item.level === level) && (!categories || categories.includes(item.category!))

export function makeTurn(
  game: GameData,
  item: GameData['items'][number],
  turn: { round: number; contestant: Entry; seconds: number; random: () => number },
): Turn {
  const { round, contestant, seconds, random } = turn
  const options = item.options ?? []
  return {
    round,
    gameId: game.id,
    contestantId: contestant.id,
    playerId: contestant.players[round % contestant.players.length]?.id,
    itemId: item.id,
    options: game.orderedOptions ? [...options] : shuffle(options, random),
    correct: item.correct,
    kind: game.kind,
    seconds,
    guesserScores: game.guesserScores,
  }
}

/** One game per round, in a shuffled order that repeats when rounds exceed games. */
export function buildTurns(input: {
  config: GameConfig
  contestants: Entry[]
  games: GameData[]
  seen: Seen
  random: () => number
}): Turn[] {
  const { config, contestants, games, seen, random } = input
  const order = shuffle(config.games, random).map((id) => games.find((game) => game.id === id)!)
  const pools = new Map(
    order.map((game) => [game.id, itemPool(game, seen, random).filter((item) => allows(config, item))]),
  )
  const party = config.games.length > 1
  return Array.from({ length: config.rounds }, (_, round) => {
    const game = order[round % order.length]
    const seconds = game.kind === 'judge' && party ? game.seconds : config.seconds
    return contestants.map((contestant) => {
      const item = pools.get(game.id)!.shift()
      if (!item) throw new Error(`Not enough items in ${game.id}`)
      return makeTurn(game, item, { round, contestant, seconds, random })
    })
  }).flat()
}

export const roundCounts = (party: boolean) => (party ? [3, 5, 7] : [1, 2, 3])

/** Round counts that never repeat an item, whatever order the games come in. */
export function roundOptions(input: { party: boolean; contestants: number; items: number[] }): number[] {
  const { party, contestants, items } = input
  if (!items.length) return []
  return roundCounts(party).filter((rounds) => Math.ceil(rounds / items.length) * contestants <= Math.min(...items))
}
