/** Fisher-Yates on a copy. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Not crypto.randomUUID: it is missing over plain HTTP, such as a TV on the home network.
export const newId = () => Math.random().toString(36).slice(2, 10)
