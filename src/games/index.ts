import { forbidden } from './forbidden'
import { image } from './image'
import { quote } from './quote'
import { song } from './song'
import { speed } from './speed'
import { trivia } from './trivia'
import { truth } from './truth'
import type { GameModule } from './types'

// Each game has its own item type, which the shared code never reads.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGame = GameModule<any>

/** The registry: one line per game, in the order Home shows them. */
export const games: AnyGame[] = [trivia, image, forbidden, song, quote, truth, speed]

export const getGame = (id: string) => games.find((game) => game.id === id)
