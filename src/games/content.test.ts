import { describe, expect, it } from 'vitest'
import { createSession } from '@/engine/session'
import { games } from '.'
import './content'
import { openTiles } from './image/tiles'
import { truth } from './truth'
import { toGameData, type ChoiceItem, type ForbiddenItem, type SongItem, type TruthItem } from './types'

/* Vite resolves these as the content does, so a file that is gone is missing here too. */
const files = Object.values(
  import.meta.glob(['./*/pictures/*', '../assets/sounds/questions/*'], {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)

/** The games whose items are text; pictures grow on their own. */
const written = games.filter((g) => g.id !== 'image')
const itemsOf = <Item>(id: string) => games.find((g) => g.id === id)!.items as Item[]

/** Without short vowels and with one spelling of alef, yeh and teh marbuta, so near copies match. */
const plain = (text: string) =>
  text
    .replace(/[\u064B-\u065F\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .trim()

const items = games.flatMap((game) => game.items)

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return value && typeof value === 'object' ? Object.values(value).flatMap(texts) : []
}

/** What content.json must hold for each game, since the compiler does not read it. */
const text = (value: unknown) => typeof value === 'string'
const list = (size: number) => (value: unknown) => Array.isArray(value) && value.length === size && value.every(text)
const choiceFields = { prompt: text, answer: text, wrong: list(3), fact: text }
const fields: Record<string, Record<string, (value: unknown) => boolean>> = {
  trivia: choiceFields,
  quote: choiceFields,
  image: choiceFields,
  truth: { statement: text, isTrue: (value) => typeof value === 'boolean', fact: text },
  forbidden: { word: text, banned: list(4) },
  song: { title: text, artist: text },
  speed: { challenge: text },
}

describe('content', () => {
  it('has the right fields and types, and no others', () => {
    for (const game of games) {
      for (const { id, level, category, hint, media, ...own } of game.items) {
        expect(id).toMatch(/^[a-z]+(-[a-z0-9]+)+$/)
        expect([1, 2, 3], id).toContain(level)
        expect(text(category), id).toBe(true)
        expect(hint === undefined || (text(hint) && game.answer === 'choice' && game.variant !== 'truth'), id).toBe(
          true,
        )
        expect(!!media || game.id !== 'image', id).toBe(true)
        expect(Object.keys(own).sort(), id).toEqual(Object.keys(fields[game.id]).sort())
        for (const [name, value] of Object.entries(own))
          expect(fields[game.id][name](value), `${id}: ${name}`).toBe(true)
      }
    }
  })

  it('lists the games in Home order', () => {
    expect(games.map((g) => g.id)).toEqual(['trivia', 'image', 'forbidden', 'song', 'quote', 'truth', 'speed'])
  })

  it('has ids that are unique across games and start with the game', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
    for (const game of games) {
      for (const item of game.items) expect(item.id.startsWith(`${game.id}-`), item.id).toBe(true)
    }
  })

  it('offers four different options with the right one among them', () => {
    for (const game of games.filter((g) => g.answer === 'choice' && g.variant !== 'truth')) {
      for (const item of game.items) {
        const options = game.options!(item)
        expect(new Set(options).size, item.id).toBe(4)
        expect(options, item.id).toContain(game.correct!(item))
      }
    }
  })

  it('has at least fifty items in every written game', () => {
    for (const game of written) expect(game.items.length, game.id).toBeGreaterThanOrEqual(50)
  })

  it('keeps each written game to a few categories of eight items or more', () => {
    for (const game of written) {
      const sizes = new Map<string, number>()
      for (const { category } of game.items) sizes.set(category, (sizes.get(category) ?? 0) + 1)
      expect(sizes.size, game.id).toBeLessThanOrEqual(8)
      for (const [category, size] of sizes) expect(size, `${game.id}: ${category}`).toBeGreaterThanOrEqual(8)
    }
  })

  it('does not give the right answer away by its length', () => {
    for (const game of games.filter((g) => g.answer === 'choice' && g.variant !== 'truth')) {
      const longest = (game.items as ChoiceItem[]).filter((item) =>
        item.wrong.every((wrong) => item.answer.length > wrong.length),
      )
      expect(longest.length / game.items.length, game.id).toBeLessThanOrEqual(0.4)
    }
  })

  it('has no prompt, statement, word or song title twice in a game', () => {
    for (const game of written) {
      const seen = game.items.map((item) => {
        const { prompt, statement, word, title, challenge } = item as Record<string, string>
        return plain(prompt ?? statement ?? word ?? title ?? challenge)
      })
      expect(
        seen.filter((text, i) => seen.indexOf(text) !== i),
        game.id,
      ).toEqual([])
    }
  })

  it('writes Arabic with Arabic digits', () => {
    for (const game of games) {
      for (const item of game.items) {
        const { id, media, ...rest } = item
        for (const text of texts([rest, media?.alt, media?.credit])) expect(text, id).not.toMatch(/[0-9]/)
      }
    }
  })

  it('has a hint for every harder question, and no hint that says the answer', () => {
    for (const item of [...itemsOf<ChoiceItem>('trivia'), ...itemsOf<ChoiceItem>('quote')]) {
      if (item.level > 1) expect(item.hint, item.id).toBeTruthy()
      if (item.hint) expect(` ${plain(item.hint)} `, item.id).not.toContain(` ${plain(item.answer)} `)
    }
  })

  it('has alt text, a credit and an existing file for all media', () => {
    for (const { id, media } of items) {
      if (!media) continue
      expect(media.alt.trim(), id).not.toBe('')
      expect(media.credit?.trim(), id).toBeTruthy()
      expect(files, id).toContain(media.src)
    }
  })

  it('asks at least six questions about a sound', () => {
    expect(itemsOf<ChoiceItem>('trivia').filter((i) => i.media?.kind === 'audio').length).toBeGreaterThanOrEqual(6)
  })

  it('has no empty text', () => {
    for (const game of games) {
      for (const text of texts([game.name, game.text, game.judge?.yes, game.judge?.no, game.items])) {
        expect(text.trim(), game.id).not.toBe('')
      }
      for (const item of game.items) expect(game.reveal(item).trim(), item.id).not.toBe('')
    }
  })
})

describe('صح ولا كدب؟', () => {
  it('never shuffles صح and كدب', () => {
    for (const random of [() => 0, () => 0.99, Math.random]) {
      const session = createSession({
        config: {
          mode: 'teams',
          games: ['truth'],
          rounds: 3,
          seconds: 20,
          rules: { correct: 100, speedBonus: true, doubleCard: true },
        },
        contestants: ['a', 'b'].map((id, color) => ({ id, name: id, color, players: [] })),
        games: [toGameData(truth)],
        seen: {},
        random,
        now: 0,
      })
      for (const turn of session.turns) expect(turn.options).toEqual(['صح', 'كدب'])
    }
  })
})

describe('picture tiles', () => {
  const count = (progress: number) => openTiles(progress).filter(Boolean).length

  it('starts covered, opens by time and ends open', () => {
    expect([0, 0.07, 0.08, 0.5, 0.93, 1].map(count)).toEqual([0, 0, 1, 6, 12, 12])
  })

  it('follows the scattered order', () => {
    const first = openTiles(0.08)
    expect(first.indexOf(true)).toBe(1)
    expect(openTiles(0.16).flatMap((open, i) => (open ? [i] : []))).toEqual([1, 8])
  })
})

describe('صح ولا كدب؟ content', () => {
  it('is about half true and half false', () => {
    const all = itemsOf<TruthItem>('truth')
    const yes = all.filter((i) => i.isTrue).length
    expect(Math.abs(yes - (all.length - yes))).toBeLessThanOrEqual(all.length / 10)
  })
})

describe('ممنوع تقول content', () => {
  it('bans exactly four words, none of them holding the word or held by it', () => {
    for (const item of itemsOf<ForbiddenItem>('forbidden')) {
      expect(new Set(item.banned).size, item.id).toBe(4)
      for (const banned of item.banned.map(plain)) {
        expect(banned.includes(plain(item.word)) || plain(item.word).includes(banned), `${item.id}: ${banned}`).toBe(
          false,
        )
      }
    }
  })
})

describe('دندنها content', () => {
  it('names a performer for every song', () => {
    for (const { id, artist } of itemsOf<SongItem>('song')) expect(artist, id).not.toMatch(/^أغنية|تراث|غير معروف/)
  })
})
