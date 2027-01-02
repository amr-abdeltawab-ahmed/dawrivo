import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persisted } from '@/lib/storage'

interface Settings {
  sound: boolean
  music: boolean
  /** 0 to 1. */
  volume: number
  motion: boolean
  tv: boolean
}

export const useSettings = create<Settings & { update(patch: Partial<Settings>): void }>()(
  persist(
    (set) => ({
      sound: true,
      music: true,
      volume: 0.8,
      motion: true,
      tv: false,
      update: (patch) => set((s) => ({ ...patch, volume: Math.min(1, Math.max(0, patch.volume ?? s.volume)) })),
    }),
    persisted('settings', (saved) => ({
      ...(typeof saved.sound === 'boolean' && { sound: saved.sound }),
      ...(typeof saved.music === 'boolean' && { music: saved.music }),
      ...(typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 && { volume: saved.volume }),
      ...(typeof saved.motion === 'boolean' && { motion: saved.motion }),
      ...(typeof saved.tv === 'boolean' && { tv: saved.tv }),
    })),
  ),
)
