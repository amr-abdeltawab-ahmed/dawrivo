import type { SpeedItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const speed: GameModule<SpeedItem> = {
  id: 'speed',
  name: 'على السريع',
  text: {
    card: 'تحدّي في ١٥ ثانية، ومفيش تفكير.',
    rule: 'تحدّي في ١٥ ثانية.',
    how: '١٥ ثانية بس. ابدأوا أول ما الستارة تفتح!',
    steps: ['التحدّي بيظهر والوقت بيبدأ فورًا.', 'لاعب واحد ينفّذ بصوت عالي.', 'المنافسين هما الحكم.'],
    score: '١٥٠ نقطة لو خلّصتوا التحدّي.',
  },
  card: {
    background: 'radial-gradient(circle at 50% 32%, #ff7a2f, #c42814 52%, #5b0d10)',
    ink: 'text-ink-soft',
  },
  variant: 'list',
  answer: 'judge',
  seconds: [15],
  defaultSeconds: 15,
  judge: { yes: 'عملوها!', no: 'ماكمّلوش', guesserScores: false },
  reveal: () => 'الحكم للباقيين، ومفيش فصال.',
  items: [],
  Stage,
  Art,
}
