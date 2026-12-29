import type { ForbiddenItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const forbidden: GameModule<ForbiddenItem> = {
  id: 'forbidden',
  name: 'ممنوع تقول',
  text: {
    card: 'اشرح الكلمة… من غير أسهل كلام.',
    rule: 'اشرح الكلمة من غير الكلام الممنوع.',
    how: 'اللي بيشرح لوحده يشوف الشاشة. واللي بيخمّنوا مايبصّوش!',
    steps: [
      'واحد يمسك الشاشة ويشوف الكلمة.',
      'يشرحها للي هيخمّنوا من غير ولا كلمة من الممنوعين.',
      'المنافسين يراقبوا، ويدوسوا لو سمعوا كلمة ممنوعة.',
    ],
    score: '١٥٠ نقطة لو عرفوها قبل الوقت. وفي اللعب الفردي: ١٠٠ للي بيشرح، و٥٠ للي عرفها.',
  },
  card: {
    background: 'radial-gradient(circle at 50% 30%, #3a1a1c, #170a0c)',
    ink: 'text-[#ffd9cf]',
  },
  variant: 'list',
  answer: 'judge',
  seconds: [30, 45, 60],
  defaultSeconds: 45,
  judge: { yes: 'عرفوها!', no: 'قال كلمة ممنوعة', guesserScores: true },
  reveal: (item) => `الكلمة كانت: ${item.word}`,
  items: [],
  Stage,
  Art,
}
