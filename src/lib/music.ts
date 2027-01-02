import { useEffect } from 'react'
import url from '@/assets/menu-music.mp3?url'

/* The menu loop. The file has half a second of itself wrapped round both ends, so the loop points
   are clear of the silence an MP3 encoder adds. */
const LOOP_START = 0.5
const LOOP_END = LOOP_START + 2919724 / 44100
/** Low enough to talk over, even with the volume slider at full. */
const LOUDEST = 0.21

let wanted = false
let level = 0
let context: AudioContext | undefined
let gain: GainNode | undefined
let source: AudioBufferSourceNode | undefined
let loading: Promise<AudioBuffer> | undefined

async function sync() {
  if (gain) gain.gain.value = level
  if (!wanted) {
    source?.stop()
    source = undefined
    return
  }
  if (!context || source) return
  try {
    loading ??= fetch(url)
      .then((response) => response.arrayBuffer())
      .then((data) => context!.decodeAudioData(data))
    const buffer = await loading
    // Things may have changed while it loaded.
    if (!wanted || source) return
    gain = context.createGain()
    gain.gain.value = level
    gain.connect(context.destination)
    source = context.createBufferSource()
    Object.assign(source, { buffer, loop: true, loopStart: LOOP_START, loopEnd: LOOP_END })
    source.connect(gain)
    source.start(0, LOOP_START)
  } catch {
    // No audio here, or no network yet: try again at the next touch.
    loading = undefined
  }
}

/** Browsers allow sound only after a touch or a key. */
function unlock() {
  if (!wanted) return
  try {
    context ??= new AudioContext()
    void context.resume()
    void sync()
  } catch {
    // No audio here.
  }
}

/** Plays the loop while `on`, at a volume from 0 to 1. */
export function useMusic(on: boolean, volume: number) {
  useEffect(() => {
    wanted = on
    level = LOUDEST * volume
    // Switched on after a first touch: no need to wait for another.
    if (navigator.userActivation?.hasBeenActive) unlock()
    void sync()
    const hidden = () => void (document.hidden ? context?.suspend() : context?.resume())
    addEventListener('pointerup', unlock)
    addEventListener('keydown', unlock)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      removeEventListener('pointerup', unlock)
      removeEventListener('keydown', unlock)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [on, volume])
}
