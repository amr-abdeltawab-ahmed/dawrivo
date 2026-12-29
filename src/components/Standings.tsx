import { ranking } from '@/engine/scoring'
import type { Contestant } from '@/engine/types'
import { num } from './num'
import { colors } from './stage/colors'

/** The ranked list shown between the rounds of a party. */
export default function Standings({ contestants }: { contestants: Contestant[] }) {
  return (
    <ol className="m-0 flex w-full list-none flex-col gap-2 p-0 text-start">
      {ranking(contestants).map((c) => {
        const [bright, deep] = colors[c.color]
        return (
          <li
            key={c.id}
            className="flex items-center gap-4 rounded-panel px-[1.2rem] py-1"
            style={{ background: deep, boxShadow: `inset 0 .2rem 0 ${bright}` }}
          >
            <span className="font-display text-[1.9rem]" style={{ color: bright }}>
              {num(c.rank)}
            </span>
            <span className="min-w-0 flex-1 font-bold break-words">{c.name}</span>
            <span className="font-display text-[1.9rem]">{num(c.score)}</span>
          </li>
        )
      })}
    </ol>
  )
}
