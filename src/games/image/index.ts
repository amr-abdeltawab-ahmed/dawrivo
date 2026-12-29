import { choice, choiceScore } from '../choice'
import type { ChoiceItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const image: GameModule<ChoiceItem> = {
  ...choice,
  id: 'image',
  name: 'خمّن الصورة',
  text: {
    card: 'الصورة بتتكشف حتة حتة.',
    rule: 'الصورة بتتكشف حتة حتة.',
    how: 'كل ما تستنوا الصورة توضح أكتر، والنقط تقل.',
    steps: ['الصورة متغطية بـ ١٢ مربع.', 'المربعات بتتشال واحد ورا التاني.', 'خمّنوا بدري عشان تلمّوا نقط أكتر.'],
    score: choiceScore,
  },
  card: {
    background: 'linear-gradient(180deg, #0f4a4d, #08262b)',
    ink: 'text-[#d5f3ee]',
  },
  variant: 'image',
  items: [],
  Stage,
  Art,
}
