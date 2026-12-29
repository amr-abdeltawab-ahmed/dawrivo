/*
 * Renders the prototype's tone sequences to the WAV files in src/assets/sounds (mono, 16 bit, 22.05 kHz).
 * The files are committed: run this by hand, only after changing the notes.
 *
 *   node tools/sounds.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const rate = 22050
/* The prototype plays each note at 0.13; at the default volume of 0.8 these files sound the same. */
const gain = 0.13 / 0.8
const step = 0.11
const decay = 0.24
const length = 0.26

const sounds = {
  tick: [[880], 'square'],
  right: [[523, 659, 784, 1047], 'triangle'],
  wrong: [[220, 165], 'sawtooth'],
  navigate: [[392, 523], 'triangle'],
  open: [[392, 494, 587], 'triangle'],
  double: [[659, 880], 'triangle'],
  win: [[523, 523, 659, 784, 1047, 1319], 'triangle'],
}

/* The level of the nth harmonic of each wave. */
const harmonics = {
  square: (n) => (n % 2 ? 1 / n : 0),
  sawtooth: (n) => (n % 2 ? 1 : -1) / n,
  triangle: (n) => (n % 2 ? (n % 4 === 1 ? 1 : -1) / (n * n) : 0),
}

/** One cycle-accurate note, built from harmonics below half the rate (no aliasing) and scaled to a peak of 1. */
function note(frequency, type) {
  const count = Math.floor(rate / 2 / frequency)
  const wave = Array.from({ length: Math.round(length * rate) }, (_, i) => {
    let value = 0
    for (let n = 1; n <= count; n++) value += harmonics[type](n) * Math.sin((2 * Math.PI * n * frequency * i) / rate)
    return value
  })
  const peak = Math.max(...wave.map(Math.abs))
  return wave.map((value, i) => {
    const time = i / rate
    const envelope = gain * (0.001 / gain) ** Math.min(1, time / decay)
    // A few milliseconds in and out, so that nothing clicks.
    const fade = Math.min(1, time / 0.003, (length - time) / 0.01)
    return (value / peak) * envelope * fade
  })
}

function wav(samples) {
  const data = Buffer.alloc(44 + samples.length * 2)
  data.write('RIFF', 0)
  data.writeUInt32LE(data.length - 8, 4)
  data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20) // PCM
  data.writeUInt16LE(1, 22) // mono
  data.writeUInt32LE(rate, 24)
  data.writeUInt32LE(rate * 2, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write('data', 36)
  data.writeUInt32LE(samples.length * 2, 40)
  samples.forEach((value, i) => data.writeInt16LE(Math.round(value * 32767), 44 + i * 2))
  return data
}

const folder = new URL('../src/assets/sounds/', import.meta.url)
mkdirSync(folder, { recursive: true })
let total = 0
for (const [name, [notes, type]] of Object.entries(sounds)) {
  const samples = new Float64Array(Math.round(((notes.length - 1) * step + length) * rate))
  notes.forEach((frequency, n) => {
    const start = Math.round(n * step * rate)
    note(frequency, type).forEach((value, i) => (samples[start + i] += value))
  })
  const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0)
  if (peak >= 1) throw new Error(`${name} clips`)
  const file = wav(samples)
  writeFileSync(new URL(`${name}.wav`, folder), file)
  total += file.length
  console.log(`${name}.wav  ${file.length} bytes  peak ${peak.toFixed(3)}`)
}
console.log(`total ${total} bytes`)
