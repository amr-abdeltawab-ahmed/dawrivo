import type { Phase } from '@/engine/types'
import Question from '../Question'
import type { SongItem } from '../types'

export default function Stage({ item, phase }: { item: SongItem; phase: Phase }) {
  return (
    <>
      <Question text={item.title} size="judged" />
      {phase === 'play' && (
        <p className="m-0 text-[1.2rem] font-medium text-ink-soft short:text-[.95rem]">
          {item.artist} — دندن اللحن من غير كلام
        </p>
      )}
    </>
  )
}
