/** Moves focus to the main heading or action after the page or the phase changes. */
export function focusMain(selector = 'main h1') {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) return
  if (!element.matches('button, a')) element.tabIndex = -1
  element.focus({ preventScroll: true })
}
