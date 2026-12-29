import { num } from '@/components/num'

const bulbs = Array.from({ length: 24 }, (_, i) => i)

/** fraction: time left from 0 to 1. Sizes are in em, so a font size scales the whole ring. */
export default function TimerRing({ fraction, seconds, low }: { fraction: number; seconds: number; low: boolean }) {
  const lit = Math.ceil(fraction * bulbs.length)
  const left = Math.ceil(seconds)
  return (
    <div className="text-base max-sm:text-[.8rem] short:text-[.64rem] tv:text-[.8rem]">
      <div
        role="timer"
        aria-label={`باقي ${num(left)} ثانية`}
        className={`relative size-[8.6em] rounded-full bg-[radial-gradient(circle,#6b0d1c_0_46%,#2b0810_62%)] ${low ? 'animate-[throb_1s_infinite]' : ''}`}
      >
        {bulbs.map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -m-[.37em] size-[.74em] rounded-full"
            style={{
              transform: `rotate(${i * 15}deg) translateY(-3.8em)`,
              background: i < lit ? (low ? 'var(--color-time-low)' : '#ffd970') : '#4a1a20',
              boxShadow: i < lit ? `0 0 .7em ${low ? '#ff2c41' : '#ffab2e'}` : 'none',
            }}
          />
        ))}
        <span
          className={`absolute inset-0 flex items-center justify-center font-display ${low ? 'text-time-low-soft' : ''}`}
        >
          <span className="text-[3.6em]">{num(left)}</span>
        </span>
      </div>
    </div>
  )
}
