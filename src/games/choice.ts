import type { ChoiceItem, GameModule } from './types'

/** What the games with one right answer out of four share. */
export const choice = {
  answer: 'choice',
  seconds: [15, 20, 30],
  defaultSeconds: 20,
  options: (item) => [item.answer, ...item.wrong],
  correct: (item) => item.answer,
  reveal: (item) => item.fact,
} satisfies Partial<GameModule<ChoiceItem>>

export const choiceScore = '١٠٠ نقطة للصح، ولحد ١٠٠ زيادة على السرعة.'
