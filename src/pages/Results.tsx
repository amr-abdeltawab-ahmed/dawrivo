import { useMemo } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { num } from '@/components/num'
import { colors } from '@/components/stage/colors'
import Confetti from '@/components/stage/Confetti'
import Podium from '@/components/stage/Podium'
import Trophy from '@/components/stage/Trophy'
import Button from '@/components/ui/Button'
import { leaders } from '@/engine/scoring'
import { startTieBreak } from '@/engine/session'
import type { Session } from '@/engine/types'
import { games, getGame } from '@/games'
import { toGameData } from '@/games/types'
import { useSeen } from '@/store/history'
import { useSession } from '@/store/session'

const cell = 'border-b border-ink/15 px-2 py-2'

/** Where each contestant's points came from. Changes made by hand get a row of their own. */
function PerGame({ session }: { session: Session }) {
  const { contestants, results } = session
  const points = (contestantId: string, gameId?: string) =>
    results
      .filter((r) => r.contestantId === contestantId && (!gameId || r.gameId === gameId))
      .reduce((sum, r) => sum + r.points, 0)
  const rows = [...new Set(results.map((r) => r.gameId))].map((gameId) => ({
    label: getGame(gameId)!.name,
    values: contestants.map((c) => points(c.id, gameId)),
  }))
  if (contestants.some((c) => c.score !== points(c.id))) {
    rows.push({ label: 'تعديل بالإيد', values: contestants.map((c) => c.score - points(c.id)) })
  }
  rows.push({ label: 'المجموع', values: contestants.map((c) => c.score) })
  return (
    <section className="relative w-full max-w-[62rem] pt-8">
      <h2 className="m-0 mb-2 font-display text-[2.1rem] font-normal">النقط في كل لعبة</h2>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="جدول النقط في كل لعبة">
        <table className="w-full border-collapse text-[.94rem] break-words">
          <thead>
            <tr>
              <th scope="col" className={`${cell} text-start`}>
                اللعبة
              </th>
              {contestants.map((c) => (
                <th key={c.id} scope="col" className={cell} style={{ color: colors[c.color][0] }}>
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, values }) => (
              <tr key={label} className="last:font-extrabold">
                <th scope="row" className={`${cell} text-start`}>
                  {label}
                </th>
                {values.map((value, i) => (
                  <td key={contestants[i].id} className={cell}>
                    {num(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Winner({ session }: { session: Session }) {
  const { rematch, tieBreak } = useSession.getState()
  const seen = useSeen((s) => s.seen)
  const navigate = useNavigate()
  const top = leaders(session.contestants)
  const tie = top.length > 1
  const color = tie ? 'var(--color-gold)' : colors[top[0].color][0]
  // Asking the engine is the only way to know whether unused questions are left.
  const canBreak = useMemo(
    () => startTieBreak(session, { games: games.map(toGameData), seen, random: Math.random }) !== session,
    [session, seen],
  )
  const again = (action: () => void) => {
    action()
    navigate('/play')
  }
  const players = tie
    ? canBreak
      ? 'لازم جولة تفصل بينكم.'
      : 'مفيش أسئلة تانية، يبقى تعادل.'
    : session.config.mode === 'teams'
      ? top[0].players.map((p) => p.name).join('، ')
      : ''
  return (
    <main className="safe relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pt-[1.6rem] text-center max-sm:px-4">
      <title>النتيجة | دوريفو</title>
      <div aria-hidden="true">
        {[
          ['-32rem', '0s'],
          ['-12rem', '-3s'],
          ['8rem', '-5s'],
        ].map(([offset, delay]) => (
          <div key={offset} className="beam" style={{ left: `calc(50% + ${offset})`, animationDelay: delay }} />
        ))}
      </div>
      <div className="relative flex min-h-[calc(100dvh-1.6rem)] w-full flex-col items-center">
        <Confetti />
        <div className="relative flex flex-1 flex-col items-center justify-center gap-1">
          <Trophy />
          <p className="m-0 text-[1.3rem] font-bold">
            {tie ? 'النتيجة النهائية' : session.config.mode === 'teams' ? 'نجوم السهرة' : 'نجم السهرة'}
          </p>
          <h1
            className="pop m-0 font-display text-[clamp(3.8rem,11vw,8.6rem)] leading-[1.15] font-normal break-words"
            style={{
              color,
              textShadow: `0 .05em 0 rgba(0,0,0,.5), 0 0 4rem color-mix(in srgb, ${color} 60%, transparent)`,
            }}
          >
            {tie ? 'تعادل نار!' : top[0].name}
          </h1>
          <p className="m-0 text-[1.15rem] text-ink-soft">{players}</p>
          <div className="my-[1.3rem] flex flex-wrap justify-center gap-[.9rem]">
            {tie && canBreak && (
              <Button
                data-key="main"
                className="min-h-[3.8rem] px-[2.2rem] text-[1.2rem]"
                onClick={() => again(tieBreak)}
              >
                جولة فاصلة
              </Button>
            )}
            <Button
              variant={tie && canBreak ? 'ghost' : undefined}
              data-key={tie && canBreak ? undefined : 'main'}
              className="min-h-[3.8rem] px-[2.2rem] text-[1.2rem]"
              onClick={() => again(rematch)}
            >
              عايزين الإعادة!
            </Button>
            <Button variant="ghost" className="min-h-[3.8rem] px-[1.8rem] text-[1.05rem]" onClick={() => navigate('/')}>
              لعبة تانية
            </Button>
          </div>
        </div>
        <Podium contestants={session.contestants} />
      </div>
      {session.config.games.length > 1 && <PerGame session={session} />}
    </main>
  )
}

export default function Results() {
  const session = useSession((s) => s.session)
  if (!session) return <Navigate to="/" replace />
  if (session.phase !== 'finished') return <Navigate to="/play" replace />
  return <Winner session={session} />
}
