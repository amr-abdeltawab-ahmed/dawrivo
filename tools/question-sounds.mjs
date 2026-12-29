/*
 * Synthesises the sounds that some سين وجيم questions ask about (mono, 16 bit, 11.025 kHz), original to Dawrivo.
 * The files are committed: run this by hand, only after changing a sound.
 *
 *   node tools/question-sounds.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const rate = 11025
const limit = 120 * 1024

/** A plain tone with a few milliseconds in and out, so that nothing clicks. */
const tone = (start, length, frequency, level = 0.45) => ({ start, length, frequency, level, decay: 0 })
/** A short knock that dies away, for counting and rhythm. */
const knock = (start, frequency, level = 0.6) => ({ start, length: 0.14, frequency, level, decay: 0.035 })

/* Morse SOS: a dot is one unit, a dash three, one unit between signs and three between letters. */
function morse(code, unit) {
  const notes = []
  let at = 0
  for (const sign of code) {
    if (sign === ' ') {
      at += 2 * unit
      continue
    }
    const length = sign === '.' ? unit : 3 * unit
    notes.push(tone(at, length, 700))
    at += length + unit
  }
  return notes
}

const times = (count, make) => Array.from({ length: count }, (_, i) => make(i))

const sounds = {
  sos: morse('... --- ...', 0.11),
  beats: times(7, (i) => knock(i * 0.48, 220)),
  scale: [262, 294, 330, 349, 392, 440, 494, 523].map((frequency, i) => tone(i * 0.36, 0.32, frequency)),
  highest: [330, 880, 440].map((frequency, i) => tone(i * 0.9, 0.55, frequency)),
  // Three groups of five knocks; the last is the fastest.
  speed: [
    ...times(5, (i) => knock(i * 0.36, 300)),
    ...times(5, (i) => knock(2.2 + i * 0.27, 300)),
    ...times(5, (i) => knock(3.95 + i * 0.13, 300)),
  ],
  // One heavy knock, then two light ones, four times over.
  waltz: times(12, (i) => (i % 3 ? knock(i * 0.36, 520, 0.22) : knock(i * 0.36, 180, 0.8))),
  busy: times(5, (i) => tone(i * 0.9, 0.45, 425)),
}

function render(notes) {
  const end = Math.max(...notes.map((n) => n.start + n.length))
  const samples = new Float64Array(Math.ceil((end + 0.05) * rate))
  for (const { start, length, frequency, level, decay } of notes) {
    const from = Math.round(start * rate)
    for (let i = 0; i < Math.round(length * rate); i++) {
      const time = i / rate
      const fade = Math.min(1, time / 0.004, (length - time) / 0.01)
      const envelope = decay ? Math.exp(-time / decay) : 1
      samples[from + i] += level * fade * envelope * Math.sin(2 * Math.PI * frequency * time)
    }
  }
  return samples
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
  samples.forEach((value, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value)) * 32767), 44 + i * 2))
  return data
}

const folder = new URL('../src/assets/sounds/questions/', import.meta.url)
mkdirSync(folder, { recursive: true })
for (const [name, notes] of Object.entries(sounds)) {
  const file = wav(render(notes))
  if (file.length >= limit) throw new Error(`${name} is too large: ${file.length} bytes`)
  writeFileSync(new URL(`${name}.wav`, folder), file)
  console.log(`${name}.wav  ${file.length} bytes`)
}
