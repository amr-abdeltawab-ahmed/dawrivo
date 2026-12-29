import { choice, choiceScore } from '../choice'
import type { ChoiceItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const trivia: GameModule<ChoiceItem> = {
  ...choice,
  id: 'trivia',
  name: 'سين وجيم',
  text: {
    card: 'معلومات عامة بأربع اختيارات، واللي يجاوب أسرع ياخد أكتر.',
    rule: 'سؤال وأربع اختيارات.',
    how: 'اتشاوروا بسرعة: كل ثانية باقية بتزوّد نقطكم.',
    steps: ['السؤال بيظهر ومعاه أربع إجابات.', 'فكّروا واختاروا قبل ما اللمض يطفي.', 'اختيار واحد بس، ومفيش رجوع فيه.'],
    score: choiceScore,
  },
  card: {
    background: 'radial-gradient(circle at 26% 40%, #f0344d, #a30f26 48%, #4f0813)',
    ink: 'text-ink-soft font-medium',
  },
  variant: 'list',
  items: [],
  Stage,
  Art,
}
