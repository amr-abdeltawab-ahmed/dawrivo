import type { CSSProperties } from 'react'
import { num } from '@/components/num'
import { colors } from './colors'

type Props = { contestants: { id: string; name: string; score: number; color: number }[]; activeId?: string }

/** One lectern each; the one whose turn it is stands up and lights. */
export default function Lecterns({ contestants, activeId }: Props) {
  const count = contestants.length
  // More than three would cut names on a phone, so they wrap into rows.
  const rows =
    count < 4 ? '' : `max-sm:grid max-sm:gap-y-2 ${count === 4 ? 'max-sm:grid-cols-2' : 'max-sm:grid-cols-3'}`
  // Five or six leave no room for the score beside the name on a low screen.
  const stack = count > 4
  // Four on a phone: name and score side by side, so two rows stay low.
  const side = count === 4 ? 'max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-2 max-sm:px-5' : ''
  return (
    <section aria-label="النقاط" className={`mx-auto w-full max-w-[74rem] ${count > 3 ? 'max-sm:pb-2.5' : ''}`}>
      <ul className={`m-0 flex list-none items-end justify-center gap-[.7rem] p-0 ${rows}`}>
        {contestants.map(({ id, name, score, color }) => {
          const active = id === activeId
          const [bright, deep] = colors[color]
          return (
            <li
              key={id}
              aria-current={active || undefined}
              className={`max-w-[19rem] min-w-0 flex-1 px-[1.4rem] pt-[.8rem] pb-[1.7rem] text-center [clip-path:polygon(0_0,100%_0,94%_100%,6%_100%)] [transition:transform_.5s_cubic-bezier(.2,1.4,.4,1)] max-sm:px-2 max-sm:pt-1.5 max-sm:pb-2 short:flex short:items-center short:justify-center short:gap-3 short:px-4 short:pt-1 short:pb-[.6rem] tv:pt-2 tv:pb-4 ${active ? 'bg-[linear-gradient(180deg,var(--c),var(--c)_70%,var(--deep))] text-[#210a0c] short:bg-[linear-gradient(var(--c),var(--c))]' : 'translate-y-4 bg-(--deep) text-ink max-sm:translate-y-1.5 short:translate-y-1'} ${side} ${stack ? 'short:flex-col short:gap-0 short:px-2' : ''}`}
              style={{ '--c': bright, '--deep': deep } as CSSProperties}
            >
              <span
                className={`line-clamp-2 min-w-0 text-[.98rem] leading-snug font-bold break-words max-sm:text-[.88rem] ${stack ? 'short:text-[.8rem] short:leading-tight' : ''}`}
              >
                {name}
              </span>
              <span
                className={`block font-display text-[2.7rem] leading-[1.15] max-sm:text-[1.8rem] tv:text-[2.2rem] ${stack ? 'short:text-[1.2rem] short:leading-none' : 'short:text-[1.6rem]'}`}
              >
                {num(score)}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
