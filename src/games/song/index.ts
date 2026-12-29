import type { SongItem, GameModule } from '../types'
import Art from './Art'
import Stage from './Stage'

export const song: GameModule<SongItem> = {
  id: 'song',
  name: 'دندنها',
  text: {
    card: 'واحد يدندن والباقي يخمّن الأغنية.',
    rule: 'دندنوا اللحن من غير كلام.',
    how: 'اللي هيدندن لوحده يشوف الشاشة. من غير ولا كلمة من الأغنية!',
    steps: [
      'واحد يشوف اسم الأغنية لوحده.',
      'يدندن اللحن أو يطبّل، من غير كلام.',
      'اللي بيخمّن يقول اسم الأغنية قبل الوقت.',
    ],
    score: '١٥٠ نقطة لو عرفوا الأغنية. وفي اللعب الفردي: ١٠٠ للي بيدندن، و٥٠ للي عرفها.',
  },
  card: {
    background: 'linear-gradient(180deg, #ffd45f, #e2901f)',
    color: '#3a1108',
    ink: 'font-medium',
  },
  variant: 'list',
  answer: 'judge',
  seconds: [20, 30, 45],
  defaultSeconds: 30,
  judge: { yes: 'عرفوها!', no: 'ماعرفوهاش', guesserScores: true },
  reveal: (item) => `الأغنية: ${item.title}، ${item.artist}`,
  items: [],
  Stage,
  Art,
}
