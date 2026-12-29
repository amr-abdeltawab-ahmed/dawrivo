import type { Phase } from '@/engine/types'
import Question from '../Question'
import type { ChoiceItem } from '../types'
import { openTiles } from './tiles'

/* Turns away as it goes; in calm or reduced motion it only fades. */
const tile =
  'border-[.06rem] border-[#f0b437] bg-[radial-gradient(circle,#c41c35,#6d0c1b)] [transition:transform_.5s,opacity_.5s] motion-reduce:[transition:opacity_.5s]! [.calm_&]:[transition:opacity_.5s]!'
const off = 'opacity-0 [transform:rotateY(90deg)] motion-reduce:[transform:none] [.calm_&]:[transform:none]'

export default function Stage({ item, phase, progress }: { item: ChoiceItem; phase: Phase; progress: number }) {
  const revealed = phase === 'reveal'
  return (
    <>
      <div className="relative aspect-[400/260] w-[min(100%,30rem,52vh)] flex-none overflow-hidden rounded-[1.2rem] border-[.5rem] border-[#f0b437] shadow-[0_0_0_.2rem_#6b3407,0_1.4rem_3rem_rgba(0,0,0,.6)] max-sm:w-[min(100%,40vh)] short:w-[min(100%,54vh)] short:border-[.3rem]">
        <img
          src={item.media!.src}
          alt={revealed ? item.media!.alt : 'صورة بتتكشف'}
          className="block size-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-4 grid-rows-3">
          {openTiles(revealed ? 1 : progress).map((open, i) => (
            <span key={i} className={`${tile} ${open ? off : ''}`} />
          ))}
        </div>
      </div>
      {!revealed && <Question text={item.prompt} size="picture" />}
    </>
  )
}
