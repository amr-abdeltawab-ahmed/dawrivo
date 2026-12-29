import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { allows, roundOptions } from '@/engine/queue'
import type { Entry, Level, Mode, ScoringRules } from '@/engine/types'
import { games as registry, getGame } from '@/games'
import { newId } from '@/lib/random'
import { persisted } from '@/lib/storage'

export const TEAM_NAMES = ['فريق الكنبة', 'فريق البلكونة', 'فريق السطوح', 'فريق المطبخ']
export const LIMITS = {
  teams: { min: 2, max: 4, name: 18 },
  individuals: { min: 2, max: 6, name: 14 },
  players: { max: 6, name: 14 },
}

interface Choices {
  mode: Mode
  teams: Entry[]
  individuals: Entry[]
  /** Rounds of one game, and of a party. */
  rounds: number
  partyRounds: number
  /** Choice games. A judged game played alone has its own in gameSeconds. */
  seconds: number
  gameSeconds: Record<string, number>
  rules: ScoringRules
  /** Party games; null means all of them. */
  games: string[] | null
  /** 0 is a mix of all levels. */
  level: 0 | Level
  /** Categories chosen per game played alone; none saved means all. */
  categories: Record<string, string[]>
}

interface Setup extends Choices {
  /** add, remove and rename work on the list of the current mode. */
  add(): void
  remove(id: string): void
  rename(id: string, name: string): void
  addPlayer(teamId: string, name: string): void
  removePlayer(teamId: string, playerId: string): void
  update(patch: Partial<Omit<Choices, 'teams' | 'individuals'>>): void
}

const freeColor = (list: Entry[]) => [0, 1, 2, 3, 4, 5].find((c) => !list.some((e) => e.color === c))!

function newEntry(mode: Mode, list: Entry[]): Entry {
  const color = freeColor(list)
  return { id: newId(), name: mode === 'teams' ? TEAM_NAMES[color] : '', color, players: [] }
}

const first = (mode: Mode) => {
  const one = newEntry(mode, [])
  return [one, newEntry(mode, [one])]
}

export const useSetup = create<Setup>()(
  persist(
    (set) => {
      const edit = (change: (list: Entry[], mode: Mode) => Entry[]) =>
        set((s) => ({ [s.mode]: change(s[s.mode], s.mode) }))
      const editTeam = (id: string, change: (team: Entry) => Entry) =>
        set((s) => ({ teams: s.teams.map((t) => (t.id === id ? change(t) : t)) }))
      return {
        mode: 'teams',
        teams: first('teams'),
        individuals: first('individuals'),
        rounds: 2,
        partyRounds: 3,
        seconds: 20,
        gameSeconds: {},
        rules: { correct: 100, speedBonus: true, doubleCard: true },
        games: null,
        level: 0,
        categories: {},
        add: () => edit((list, mode) => (list.length < LIMITS[mode].max ? [...list, newEntry(mode, list)] : list)),
        remove: (id) => edit((list, mode) => (list.length > LIMITS[mode].min ? list.filter((e) => e.id !== id) : list)),
        rename: (id, name) =>
          edit((list, mode) => list.map((e) => (e.id === id ? { ...e, name: name.slice(0, LIMITS[mode].name) } : e))),
        addPlayer: (teamId, raw) => {
          const name = raw.trim().slice(0, LIMITS.players.name)
          if (!name) return
          editTeam(teamId, (t) =>
            t.players.length < LIMITS.players.max ? { ...t, players: [...t.players, { id: newId(), name }] } : t,
          )
        },
        removePlayer: (teamId, playerId) =>
          editTeam(teamId, (t) => ({ ...t, players: t.players.filter((p) => p.id !== playerId) })),
        update: (patch) => set(patch),
      }
    },
    persisted<Setup>('setup', (saved) => {
      const list = (mode: Mode) => {
        const entries = saved[mode]
        const { min, max } = LIMITS[mode]
        const valid =
          Array.isArray(entries) &&
          entries.length >= min &&
          entries.length <= max &&
          entries.every((e) => typeof e.id === 'string' && typeof e.name === 'string' && Array.isArray(e.players))
        return valid ? { [mode]: entries } : {}
      }
      const { mode, rounds, partyRounds, seconds, gameSeconds, rules, games, level, categories } = saved
      return {
        ...list('teams'),
        ...list('individuals'),
        ...((mode === 'teams' || mode === 'individuals') && { mode }),
        ...(Number.isInteger(rounds) && { rounds }),
        ...(Number.isInteger(partyRounds) && { partyRounds }),
        ...(typeof seconds === 'number' && seconds > 0 && { seconds }),
        ...(gameSeconds && typeof gameSeconds === 'object' && { gameSeconds }),
        ...(rules && [50, 100, 200].includes(rules.correct) && { rules }),
        ...(Array.isArray(games) && { games }),
        ...([0, 1, 2, 3].includes(level!) && { level }),
        ...(categories && Object.values(categories).every(Array.isArray) && { categories }),
      }
    }),
  ),
)

/** The current mode's contestants, ready to play: blank or repeated names get a free default. */
export function cleanContestants({ mode, teams, individuals }: Choices): Entry[] {
  const list = mode === 'teams' ? teams : individuals
  const typed = new Set(list.map((e) => e.name.trim()))
  const used = new Set<string>()
  const fallback = (color: number) => {
    if (mode === 'teams') return [TEAM_NAMES[color], ...TEAM_NAMES].find((n) => !typed.has(n) && !used.has(n))!
    let n = 1
    const label = () => `لاعب ${n.toLocaleString('ar-EG')}`
    while (typed.has(label()) || used.has(label())) n++
    return label()
  }
  return list.map((entry) => {
    const trimmed = entry.name.trim()
    const name = trimmed && !used.has(trimmed) ? trimmed : fallback(entry.color)
    used.add(name)
    return { ...entry, name, players: mode === 'teams' ? entry.players : [{ id: entry.id, name }] }
  })
}

export const partyGames = ({ games }: Choices) =>
  games ? games.filter((id) => getGame(id)) : registry.map((game) => game.id)

export const categoriesOf = (gameId: string) => [...new Set(getGame(gameId)?.items.map((item) => item.category))]

/** The level and categories these games are limited to; categories only for a game played alone. */
export function filterOf({ level, categories }: Choices, gameIds: string[]) {
  let chosen: string[] | undefined
  if (gameIds.length === 1) {
    const all = categoriesOf(gameIds[0])
    const saved = all.filter((c) => categories[gameIds[0]]?.includes(c))
    if (saved.length && saved.length < all.length) chosen = saved
  }
  return { ...(level && { level }), ...(chosen && { categories: chosen }) }
}

/** Offered round counts for these games, and the one selected (undefined if nothing fits). */
export function roundChoice(setup: Choices, gameIds: string[]) {
  const party = gameIds.length > 1
  const filter = filterOf(setup, gameIds)
  const options = roundOptions({
    party,
    contestants: setup[setup.mode].length,
    items: gameIds.map((id) => getGame(id)?.items.filter((item) => allows(filter, item)).length ?? 0),
  })
  const wanted = party ? setup.partyRounds : setup.rounds
  return { options, value: options.includes(wanted) ? wanted : options.at(-1) }
}

/** The time for these games: the saved choice if the game offers it. */
export function secondsChoice(setup: Choices, gameIds: string[]): number {
  const game = gameIds.length === 1 ? getGame(gameIds[0]) : undefined
  if (game?.answer !== 'judge') return setup.seconds
  const saved = setup.gameSeconds[game.id]
  return game.seconds.includes(saved) ? saved : game.defaultSeconds
}
