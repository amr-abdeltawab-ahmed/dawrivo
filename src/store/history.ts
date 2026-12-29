import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Mode, Seen } from '@/engine/types'
import { persisted } from '@/lib/storage'

export interface MatchRecord {
  id: string
  finishedAt: number
  games: string[]
  mode: Mode
  standings: { name: string; color: number; score: number; correct: number }[]
}

interface History {
  records: MatchRecord[]
  /** Adds a finished game, or updates it after a tie-break. */
  save(record: MatchRecord): void
  remove(id: string): void
  clear(): void
}

/** Finished games, newest first, at most 50. */
export const useHistory = create<History>()(
  persist(
    (set) => ({
      records: [],
      save: (record) =>
        set(({ records }) => ({
          records: records.some((r) => r.id === record.id)
            ? records.map((r) => (r.id === record.id ? record : r))
            : [record, ...records].slice(0, 50),
        })),
      remove: (id) => set(({ records }) => ({ records: records.filter((r) => r.id !== id) })),
      clear: () => set({ records: [] }),
    }),
    persisted<History>('history', (saved) => ({
      records: saved.records!.filter((r) => r && Array.isArray(r.games) && Array.isArray(r.standings)).slice(0, 50),
    })),
  ),
)

/** Items already played, so the next game brings others. */
export const useSeen = create<{ seen: Seen; mark(gameId: string, itemId: string): void }>()(
  persist(
    (set) => ({
      seen: {},
      mark: (gameId, itemId) =>
        set(({ seen }) => ({
          seen: { ...seen, [gameId]: [...(seen[gameId] ?? []).filter((id) => id !== itemId), itemId] },
        })),
    }),
    persisted('seen', (saved) => ({
      seen: Object.fromEntries(Object.entries(saved.seen!).filter(([, ids]) => Array.isArray(ids))),
    })),
  ),
)
