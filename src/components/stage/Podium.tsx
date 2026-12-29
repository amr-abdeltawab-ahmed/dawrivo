import { num } from '@/components/num'
import { colors } from './colors'

type Props = { contestants: { id: string; name: string; score: number; color: number; correct: number }[] }

const heights = ['17rem', '14.5rem', '12.5rem', '11.5rem', '11rem', '10.5rem']

/** The leader stands second in reading order, which puts it in the middle. Equal scores share a rank. */
export default function Podium({ contestants }: Props) {
  const ranked = [...contestants].sort((a, b) => b.score - a.score)
  const [first, second, ...rest] = ranked
  const count = ranked.length
  const rows =
    count < 4 ? '' : `max-sm:grid max-sm:gap-y-2 ${count === 4 ? 'max-sm:grid-cols-2' : 'max-sm:grid-cols-3'}`
  return (
    <section aria-label="الترتيب" className="mx-auto w-full max-w-[62rem]">
      <ul className={`m-0 flex list-none items-end justify-center gap-[.6rem] overflow-hidden p-0 ${rows}`}>
        {[second, first, ...rest].map((c) => {
          const place = ranked.findIndex((other) => other.score === c.score)
          const color = colors[c.color][0]
          return (
            <li
              key={c.id}
              className="min-w-0 flex-1 rounded-t-button px-[.4rem] py-[.9rem] text-center break-words text-[#210a0c]"
              style={{
                minHeight: heights[place],
                background: `linear-gradient(180deg, ${color} 60%, color-mix(in srgb, ${color} 67%, transparent))`,
                animation: `rise .9s ${(count - ranked.indexOf(c)) * 0.18}s cubic-bezier(.2,1.2,.4,1) backwards`,
              }}
            >
              <span className="block font-display text-[2.6rem] leading-[1.1]">{num(place + 1)}</span>
              <span className="block leading-[1.35] font-extrabold">{c.name}</span>
              <span className="block font-display text-[1.9rem] leading-[1.2]">{num(c.score)}</span>
              <span className="block text-[.9rem] font-bold">إجابات صح: {num(c.correct)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
