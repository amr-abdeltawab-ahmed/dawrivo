import { choice, choiceScore } from '../choice'
import type { TruthItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const truth: GameModule<TruthItem> = {
  id: 'truth',
  name: 'صح ولا كدب؟',
  text: {
    card: 'معلومة غريبة، وقرار واحد.',
    rule: 'معلومة غريبة، وقرار واحد.',
    how: 'اسمعوا المعلومة، وصدّقوا إحساسكم.',
    steps: ['المعلومة بتظهر على الشاشة.', 'قرّروا: صح ولا كدب؟', 'بعدها تعرفوا الحقيقة وراها إيه.'],
    score: choiceScore,
  },
  card: {
    background: 'linear-gradient(118deg, #0f7d78 50%, #c3172f 50.3%)',
    /* The text sits over both paddles, so it gets its own shade. */
    shade: 'bg-[linear-gradient(180deg,transparent,rgba(20,4,8,.78)_40%)]',
    ink: '',
  },
  variant: 'truth',
  answer: 'choice',
  seconds: choice.seconds,
  defaultSeconds: choice.defaultSeconds,
  options: () => ['صح', 'كدب'],
  orderedOptions: true,
  correct: (item) => (item.isTrue ? 'صح' : 'كدب'),
  reveal: (item) => item.fact,
  items: [],
  Stage,
  Art,
}
