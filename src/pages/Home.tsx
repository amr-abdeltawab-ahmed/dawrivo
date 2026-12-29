import { History } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Logo from '@/components/Logo'
import { num } from '@/components/num'
import Beams from '@/components/stage/Beams'
import { colors } from '@/components/stage/colors'
import Button from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-class'
import Confirm from '@/components/ui/Confirm'
import { games, getGame } from '@/games'
import { useSession } from '@/store/session'

const curtain = 'velvet absolute inset-y-0 w-[16%] shadow-[0_0_4rem_#000] lg:w-[19%]'

/** The unfinished game: what it was, where it stands, and a way to drop it. */
function Resume() {
  const session = useSession((s) => s.session)
  const [asking, setAsking] = useState(false)
  if (!session || session.phase === 'finished') return null
  const { config, contestants, turns } = session
  const turn = turns[session.turn]
  const round = turn.tieBreak ? 'جولة فاصلة' : `الجولة ${num(turn.round + 1)} من ${num(config.rounds)}`
  return (
    <section
      aria-labelledby="resume"
      className="relative z-10 mt-5 flex w-full max-w-[30rem] flex-col items-center gap-2 rounded-card bg-[rgba(40,10,16,.92)] px-4 py-3 text-center shadow-[inset_0_0_0_.09rem_rgba(255,213,107,.42)]"
    >
      <div className="flex flex-wrap items-baseline justify-center gap-x-3">
        <h2 id="resume" className="m-0 font-display text-[1.7rem] leading-snug font-normal text-gold">
          كمّلوا السهرة
        </h2>
        <p className="m-0 text-[.83rem] font-bold">
          {config.games.length > 1 ? 'سهرة كاملة' : getGame(config.games[0])!.name}، {round}
        </p>
      </div>
      {/* One row of scores; five or six make two. */}
      <ul
        className={`m-0 grid w-full list-none gap-1.5 p-0 ${contestants.length > 4 ? 'grid-cols-3' : 'auto-cols-fr grid-flow-col'}`}
      >
        {contestants.map((c) => {
          const [bright, deep] = colors[c.color]
          return (
            <li
              key={c.id}
              className="flex min-w-0 flex-col justify-between rounded-[.7rem] px-1 pt-1.5"
              style={{ background: deep, boxShadow: `inset 0 .18rem 0 ${bright}` }}
            >
              <span className="text-[.74rem] leading-snug font-bold break-words">{c.name}</span>
              <span className="font-display text-[1.5rem] leading-tight">{num(c.score)}</span>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/play" className={buttonClass('gold', 'min-h-12 px-8')}>
          كمّلوا
        </Link>
        <Button variant="ghost" className="min-h-12" onClick={() => setAsking(true)}>
          امسحوها
        </Button>
      </div>
      <Confirm
        open={asking}
        text="السهرة دي هتتمسح ومش هترجع."
        yes="امسحوها"
        no="لأ، سيبوها"
        onYes={useSession.getState().discard}
        onNo={() => setAsking(false)}
      />
    </section>
  )
}

export default function Home() {
  return (
    <main className="overflow-hidden">
      <title>دوريفو | كل دور له حكاية</title>

      <section className="relative flex min-h-[37rem] flex-col items-center overflow-hidden px-6 pt-[1.4rem] pb-36">
        {/* Scenery. Curtains and beams are mirrored, so they use physical sides. */}
        <Beams inset="12%" />
        <div aria-hidden="true">
          <div className={`${curtain} right-0 rounded-[0_0_0_100%/0_0_0_70%]`} />
          <div className={`${curtain} left-0 rounded-[0_0_100%_0/0_0_70%_0]`} />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-[radial-gradient(50%_90%_at_50%_20%,rgba(255,205,100,.34),transparent),linear-gradient(180deg,#3a1410,#170709)]" />
        </div>

        <nav aria-label="القائمة" className="safe relative z-10 flex w-full max-w-[84rem] justify-between gap-3">
          <Link to="/settings#help" className={buttonClass('ghost')}>
            إزاي نلعب؟
          </Link>
          <Link to="/settings" aria-label="الإعدادات" className={buttonClass('ghost', 'min-w-12 px-4')}>
            <svg
              aria-hidden="true"
              className="size-[1.3rem]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="8" cy="17" r="2" />
            </svg>
            <span className="max-sm:hidden">الإعدادات</span>
          </Link>
        </nav>

        <div className="relative z-10 mt-4 max-w-full">
          <Logo />
        </div>
        <p className="relative z-10 mt-6 mb-[1.1rem] text-center font-display text-[clamp(1.9rem,3.4vw,2.7rem)] leading-tight text-balance">
          الستارة هتتفتح… مين نجم السهرة؟
        </p>
        {games.length > 1 && (
          <Link to="/setup/party" className={buttonClass('gold', 'relative z-10 min-h-16 px-[2.6rem] text-[1.3rem]')}>
            ابدأوا سهرة كاملة
          </Link>
        )}
        <Resume />
      </section>

      <section aria-label="الألعاب" className="relative z-10 mx-auto -mt-[6.4rem] max-w-[87rem] px-6">
        <ul className="m-0 grid list-none grid-cols-2 gap-[.8rem] p-0 sm:gap-[1.3rem] lg:grid-cols-4">
          {games.map(({ id, name, text, card: { background, color, shade, ink }, Art }, i) => {
            // The first game of the registry gets the double-width card.
            const wide = i === 0
            return (
              <li key={id} className={`grid ${wide ? 'col-span-2' : ''}`}>
                <Link to={`/setup/${id}`} className={`card ${wide ? 'wide' : ''}`} style={{ background, color }}>
                  <Art />
                  <span
                    className={`relative block ${shade ?? ''} ${wide ? 'w-[66%] px-[1.6rem] py-[1.4rem]' : 'px-[1.3rem] py-[1.2rem] max-sm:px-[.8rem] max-sm:py-[.9rem]'}`}
                  >
                    <span
                      className={`block font-display ${wide ? 'text-[3.2rem] leading-normal' : 'text-[2.3rem] leading-[1.45] max-sm:text-[1.75rem]'}`}
                    >
                      {name}
                    </span>
                    <span className={`block ${wide ? 'text-[.83rem]' : 'text-[.94rem]'} ${ink}`}>{text.card}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <footer className="flex min-h-14 items-center justify-center">
        <Link to="/history" className="inline-flex min-h-12 items-center gap-2 px-3 text-[.94rem] text-ink-soft">
          <History aria-hidden="true" className="size-[1.1rem]" />
          سهرات فاتت
        </Link>
      </footer>
    </main>
  )
}
