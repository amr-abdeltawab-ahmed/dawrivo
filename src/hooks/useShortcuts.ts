import { useEffect } from 'react'
import { useSettings } from '@/store/settings'

/*
 * Keys are read by their place (event.code), so an Arabic layout works. A shortcut clicks the element
 * marked with data-key, inside the open dialog if there is one: a key can only do what a button does.
 */
const keys: Record<string, string> = { Space: 'main', KeyP: 'p', Escape: 'p', KeyD: 'd', KeyH: 'h' }
for (let n = 1; n <= 6; n++) keys[`Digit${n}`] = keys[`Numpad${n}`] = String(n)

// By event.key: TV remotes often send no code.
const arrows: Record<string, [x: number, y: number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}

const controls = 'a[href], button:enabled, input:enabled, summary, [tabindex="0"]'
/** Where keys belong to the field: text, sliders, native radio groups. */
const fields = 'input, textarea, select, [contenteditable="true"]'

export function toggleFullscreen() {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
  change?.catch(() => {})
}

/** Moves focus to the nearest control in the arrow's direction on screen, so it works right to left too. */
function move(scope: HTMLElement, [x, y]: [number, number]): boolean {
  const all = [...scope.querySelectorAll<HTMLElement>(controls)].filter((e) => e.checkVisibility())
  const current = document.activeElement
  if (!current || current === document.body || !scope.contains(current)) {
    const first = scope.querySelector<HTMLElement>('[data-key="main"]') ?? all[0]
    first?.focus()
    return !!first
  }
  const from = current.getBoundingClientRect()
  let best: HTMLElement | undefined
  let least = Infinity
  for (const element of all) {
    const to = element.getBoundingClientRect()
    const dx = (to.left + to.right - from.left - from.right) / 2
    const dy = (to.top + to.bottom - from.top - from.bottom) / 2
    // Its middle has to be past this one's edge.
    const past = x ? dx * x > from.width / 2 : dy * y > from.height / 2
    if (element === current || !past) continue
    // The gap sideways to the direction counts most; it is zero when the two overlap.
    const gap = x
      ? Math.max(0, to.top - from.bottom, from.top - to.bottom)
      : Math.max(0, to.left - from.right, from.left - to.right)
    const cost = Math.abs(x ? dx : dy) + 3 * gap + 0.1 * Math.abs(x ? dy : dx)
    if (cost < least) {
      least = cost
      best = element
    }
  }
  best?.focus()
  return !!best
}

function onKey(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.defaultPrevented) return
  const target = event.target as Element
  const onControl = !!target.matches?.(controls)
  // A held Space or Enter must not run through several buttons.
  if (event.repeat && onControl && (event.code === 'Space' || event.key === 'Enter')) return event.preventDefault()
  if (target.matches?.(fields)) return
  const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
  const arrow = arrows[event.key]
  if (arrow) {
    if (move(dialog ?? document.body, arrow)) event.preventDefault()
    return
  }
  if (event.repeat || event.shiftKey) return
  if (event.code === 'KeyM') {
    const { sound, update } = useSettings.getState()
    return update({ sound: !sound })
  }
  if (event.code === 'KeyF') return toggleFullscreen()
  const key = keys[event.code]
  // A dialog closes itself on Escape, and a focused control answers Space itself.
  if (!key || (dialog && event.code === 'Escape') || (onControl && event.code === 'Space')) return
  const button = (dialog ?? document).querySelector<HTMLElement>(`[data-key="${key}"]`)
  if (!button) return
  event.preventDefault()
  button.click()
}

export function useShortcuts() {
  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
