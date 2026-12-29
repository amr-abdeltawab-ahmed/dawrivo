/** The prototype's scattered order: tile i comes off at step order[i]. */
const order = [5, 0, 10, 7, 2, 8, 3, 11, 1, 6, 9, 4]

/** Which of the 12 tiles are off, in reading order, at a progress from 0 to 1. */
export function openTiles(progress: number): boolean[] {
  const open = Math.floor(progress * 13)
  return order.map((step) => step < open)
}
