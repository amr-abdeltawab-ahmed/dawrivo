import type { PersistStorage } from 'zustand/middleware'

const VERSION = 1

/** localStorage that never throws: blocked, full or corrupt storage only means nothing is kept. */
const safeStorage: PersistStorage<unknown> = {
  getItem(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? 'null')
      // Older or foreign data is dropped.
      return value?.version === VERSION && value.state ? value : null
    } catch {
      return null
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // The game plays on without saving.
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      // Blocked storage has nothing to remove.
    }
  },
}

/** Persist options shared by the stores. `restore` checks what was saved; what it omits keeps its default. */
export function persisted<S extends object>(key: string, restore: (saved: Partial<S>) => Partial<S>) {
  return {
    name: `dawrivo:${key}`,
    version: VERSION,
    storage: safeStorage as PersistStorage<S>,
    merge(saved: unknown, current: S): S {
      if (!saved) return current
      try {
        return { ...current, ...restore(saved as Partial<S>) }
      } catch {
        return current
      }
    },
  }
}
