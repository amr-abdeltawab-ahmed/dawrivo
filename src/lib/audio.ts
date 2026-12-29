import type { Howl } from 'howler'
import double from '@/assets/sounds/double.wav'
import navigate from '@/assets/sounds/navigate.wav'
import open from '@/assets/sounds/open.wav'
import right from '@/assets/sounds/right.wav'
import tick from '@/assets/sounds/tick.wav'
import win from '@/assets/sounds/win.wav'
import wrong from '@/assets/sounds/wrong.wav'
import { useSettings } from '@/store/settings'

/* The only file that touches Howler. The files come from tools/sounds.mjs. */
const sources = { tick, right, wrong, navigate, open, double, win }
const loaded: Partial<Record<keyof typeof sources, Howl>> = {}

/** Plays one effect if sound is on. It never throws: play does not depend on sound. */
export async function play(name: keyof typeof sources): Promise<void> {
  try {
    const { sound, volume } = useSettings.getState()
    // Tests and very old browsers have no audio.
    if (!sound || !volume || typeof AudioContext === 'undefined') return
    const { Howl } = await import('howler')
    const howl = (loaded[name] ??= new Howl({ src: sources[name] }))
    howl.volume(volume)
    howl.play()
  } catch {
    // Silence is fine.
  }
}

/** A question's own sound: replayable and stoppable. onBlocked says that it cannot be heard. */
export function clip(src: string, onBlocked: () => void) {
  let howl: Howl | undefined
  let wanted = false
  return {
    async play(): Promise<void> {
      wanted = true
      try {
        const { sound, volume } = useSettings.getState()
        if (!sound || !volume || typeof AudioContext === 'undefined') return onBlocked()
        const { Howl } = await import('howler')
        // Stopped while Howler was loading: stay quiet.
        if (!wanted) return
        howl ??= new Howl({ src, onloaderror: onBlocked, onplayerror: onBlocked })
        howl.stop()
        howl.volume(volume)
        howl.play()
      } catch {
        onBlocked()
      }
    },
    stop() {
      wanted = false
      howl?.stop()
    },
  }
}
