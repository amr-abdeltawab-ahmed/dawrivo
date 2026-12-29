import { choice, choiceScore } from '../choice'
import type { ChoiceItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const quote: GameModule<ChoiceItem> = {
  ...choice,
  id: 'quote',
  name: 'كمّل الجملة',
  text: {
    card: 'أمثال ومقولات ناقصها آخرها.',
    rule: 'أمثال ومقولات ناقصها آخرها.',
    how: 'أول الكلام علينا، وآخره عليكم.',
    steps: ['بيظهر أول المثل بس.', 'اختاروا النهاية الصح من أربعة.', 'اللي حافظ من تيتة يكسب.'],
    score: choiceScore,
  },
  card: {
    background: 'linear-gradient(180deg, #fff3da, #eccf9b)',
    color: '#3a1108',
    ink: 'font-medium',
  },
  variant: 'list',
  items: [],
  Stage,
  Art,
}
