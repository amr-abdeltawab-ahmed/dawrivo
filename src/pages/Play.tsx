import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { focusMain } from '@/components/focus'
import { num } from '@/components/num'
import PauseDialog from '@/components/PauseDialog'
import Answers from '@/components/stage/Answers'
import { colors } from '@/components/stage/colors'
import Curtain from '@/components/stage/Curtain'
import JudgeButtons from '@/components/stage/JudgeButtons'
import Lecterns from '@/components/stage/Lecterns'
import PlayLayout from '@/components/stage/PlayLayout'
import TimerRing from '@/components/stage/TimerRing'
import Verdict from '@/components/stage/Verdict'
import Standings from '@/components/Standings'
import Button from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-class'
import type { Session } from '@/engine/types'
import { getGame } from '@/games'
import { useCountdown } from '@/hooks/useCountdown'
import { useWakeLock } from '@/hooks/useWakeLock'
import { play } from '@/lib/audio'
import { useSession } from '@/store/session'
import { useSettings } from '@/store/settings'

/** What the reveal says, on screen and to a screen reader. */
function outcome({ turns, turn, result, contestants, results }: Session) {
  const current = turns[turn]
  const name = contestants.find((c) => c.id === current.contestantId)!.name
  const ok = !!result?.ok
  const title = ok ? 'الله عليكم!' : result?.timedOut && current.kind === 'choice' ? 'الوقت خلص!' : 'مش المرة دي'
  let detail = ok ? `${num(result!.points)} نقطة لـ${name}` : `مفيش نقط لـ${name}`
  const guesser = contestants.find((c) => c.id === result?.guesserId)
  if (guesser) detail += `، و${num(results.at(-1)!.points)} لـ${guesser.name}`
  return { ok, title, detail }
}

function Ready({ session, onOpen }: { session: Session; onOpen: () => void }) {
  const { openCurtain, toggleDouble } = useSession.getState()
  const turn = session.turns[session.turn]
  const game = getGame(turn.gameId)!
  const contestant = session.contestants.find((c) => c.id === turn.contestantId)!
  const [color] = colors[contestant.color]
  const player = contestant.players.find((p) => p.id === turn.playerId)
  const newGame = session.config.games.length > 1 && session.turns[session.turn - 1]?.gameId !== turn.gameId
  const canDouble = session.config.rules.doubleCard && contestant.doubleLeft && !turn.tieBreak
  return (
    <section className="flex flex-col items-center gap-4 py-6 text-center short:col-span-2 short:gap-1 short:py-0">
      {newGame && !turn.tieBreak && (
        <p className="pop m-0 text-[1.1rem] font-bold text-gold short:text-[.83rem]">
          اللعبة الجاية <span className="font-display text-[1.9rem] font-normal short:text-[1.2rem]">{game.name}</span>
        </p>
      )}
      <p className="m-0 text-[1.3rem] font-bold short:text-[.95rem]">الدور على</p>
      <h2
        className="pop m-0 font-display text-[clamp(3.6rem,10vw,8rem)] leading-[1.15] font-normal [overflow-wrap:anywhere] short:text-[2.6rem]"
        style={{ color, textShadow: `0 0 3.5rem color-mix(in srgb, ${color} 53%, transparent)` }}
      >
        {contestant.name}
      </h2>
      {session.config.mode === 'teams' && (
        <p className="m-0 text-[1.35rem] font-bold short:text-base">
          {player ? `والميكروفون مع ${player.name}` : 'كل الفريق يلعب'}
        </p>
      )}
      <p className="m-0 max-w-[34rem] text-[1.1rem] text-balance text-ink-soft short:text-[.83rem]">{game.text.how}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-4 short:mt-1">
        <Button
          data-focus
          data-key="main"
          className="min-h-[4.4rem] px-[2.6rem] text-[1.4rem] short:min-h-12 short:text-[1.1rem]"
          onClick={() => {
            play('open')
            onOpen()
            openCurtain()
          }}
        >
          افتحوا الستارة
        </Button>
        {canDouble && (
          <button
            type="button"
            data-key="d"
            aria-pressed={session.double}
            onClick={() => {
              play('double')
              toggleDouble()
            }}
            className={`min-h-[4.4rem] rounded-button border-[.14rem] border-team-teal px-[1.6rem] text-[1.1rem] font-extrabold short:min-h-12 short:text-[.95rem] ${session.double ? 'bg-team-teal text-[#04221f]' : 'bg-[rgba(10,60,60,.5)] text-[#a8fff5]'}`}
          >
            {session.double ? 'الدبل شغّال ×٢' : 'العبوا كارت الدبل ×٢'}
          </button>
        )}
      </div>
    </section>
  )
}

/** "مين عرفها؟": everyone but the performer. The clock is already stopped, and there is no way back. */
function GuesserPicker({ session }: { session: Session }) {
  const { judge } = useSession.getState()
  const performer = session.turns[session.turn].contestantId
  const choose = (guesserId?: string) => judge(!!guesserId, guesserId)
  return (
    <div role="group" aria-labelledby="who" className="flex w-full flex-col items-center gap-4 short:gap-2">
      <h3 id="who" data-focus className="m-0 font-display text-[2.1rem] font-normal text-gold short:text-[1.3rem]">
        مين عرفها؟
      </h3>
      <div className="flex flex-wrap justify-center gap-3">
        {session.contestants
          .filter((c) => c.id !== performer)
          .map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-key={i + 1}
              onClick={() => choose(c.id)}
              className="ans min-h-14 px-6 text-[1.1rem] font-extrabold text-[#210a0c] short:min-h-12"
              style={{ background: colors[c.color][0] }}
            >
              {c.name}
            </button>
          ))}
        <Button
          variant="ghost"
          data-key={session.contestants.length}
          className="min-h-14 short:min-h-12"
          onClick={() => choose()}
        >
          ولا حد
        </Button>
      </div>
    </div>
  )
}

function Game({ session }: { session: Session }) {
  const { answer, judge, claim, next, pause, takeHint } = useSession.getState()
  const { phase, paused, claimed, config, contestants, timer, result } = session
  const turn = session.turns[session.turn]
  const game = getGame(turn.gameId)!
  const item = game.items.find((i) => i.id === turn.itemId)!
  const Stage = game.Stage
  const left = useCountdown()
  const [opened, setOpened] = useState(0)
  useWakeLock(!paused)
  const muted = useSettings((s) => !s.sound)

  const ready = phase === 'ready'
  const playing = phase === 'play'
  const revealed = phase === 'reveal'
  const seconds = Math.ceil(left / 1000)
  const progress = playing ? 1 - left / timer.totalMs : 1
  const shown = revealed ? outcome(session) : undefined
  const contestant = contestants.find((c) => c.id === turn.contestantId)!

  useEffect(() => {
    const playTarget = session.hint ? '[data-hint]' : 'main h2'
    if (!paused) focusMain(phase === 'play' && !claimed ? playTarget : '[data-focus]')
  }, [phase, session.turn, paused, claimed, session.hint])

  const running = playing && timer.runningSince !== null
  useEffect(() => {
    if (running && seconds >= 1 && seconds <= 5) play('tick')
  }, [running, seconds])

  // Only on the change itself, so coming back to a reveal is quiet.
  const before = useRef(phase)
  useEffect(() => {
    if (before.current === 'play' && phase === 'reveal') play(result?.ok ? 'right' : 'wrong')
    before.current = phase
  }, [phase, result])

  // What a screen reader hears by itself. The last seconds are one sentence, so it is said once.
  const hint = playing && session.hint ? `تلميح: ${item.hint}` : ''
  const said = ready
    ? `الدور على ${contestant.name}`
    : shown
      ? `${shown.title} ${shown.detail}`
      : running && left <= 5000
        ? `باقي ${num(5)} ثواني`
        : hint

  const progressText = turn.tieBreak ? 'جولة فاصلة' : `الجولة ${num(turn.round + 1)} من ${num(config.rounds)}`
  const last = session.turn + 1 >= session.turns.length
  const advance = () => {
    next()
    if (useSession.getState().session?.phase === 'finished') play('win')
  }

  return (
    <>
      <title>{`${game.name} | دوريفو`}</title>
      <Curtain scene={opened} />
      <p role="status" className="sr-only">
        {said}
      </p>
      <PlayLayout
        beside={game.variant === 'image' && (playing || revealed)}
        header={
          <>
            <Button variant="ghost" className="min-h-12" data-key="p" onClick={pause}>
              استراحة
            </Button>
            <div>
              <h1 className="m-0 font-display text-[1.9rem] leading-[1.45] font-normal text-gold">{game.name}</h1>
              <span className="text-[.92rem]">{progressText}</span>
            </div>
            {/* Leaving /play pauses (see App). */}
            <Link to="/settings" className={buttonClass('ghost', 'min-h-12')}>
              الإعدادات
            </Link>
          </>
        }
        timer={
          playing ? (
            <TimerRing fraction={left / timer.totalMs} seconds={left / 1000} low={left <= 5000} />
          ) : shown ? (
            <Verdict {...shown} />
          ) : undefined
        }
        prompt={
          (playing || revealed) && (
            // A new key mounts the Stage afresh, which stops a question's sound: on pause, and on mute.
            <Stage key={`${item.id}${paused || muted ? ' quiet' : ''}`} item={item} phase={phase} progress={progress} />
          )
        }
        lecterns={phase !== 'standings' && <Lecterns contestants={contestants} activeId={turn.contestantId} />}
      >
        {ready && <Ready session={session} onOpen={() => setOpened(opened + 1)} />}

        {(playing || revealed) && turn.kind === 'choice' && (
          <Answers
            variant={game.variant}
            options={turn.options}
            picked={result?.picked}
            correct={revealed ? turn.correct : undefined}
            revealed={revealed}
            onPick={answer}
          />
        )}

        {playing &&
          turn.kind === 'choice' &&
          item.hint &&
          (session.hint ? (
            <p
              data-hint
              className="pop m-0 max-w-[34rem] text-center text-[1.1rem] font-bold text-balance text-gold short:text-[.83rem]"
            >
              تلميح: {item.hint}
            </p>
          ) : (
            <Button variant="ghost" className="min-h-12" data-key="h" onClick={takeHint}>
              تلميح
              {config.rules.speedBonus && <span className="font-medium text-ink-soft">من غير زيادة السرعة</span>}
            </Button>
          ))}

        {playing &&
          turn.kind === 'judge' &&
          (claimed ? (
            <GuesserPicker session={session} />
          ) : (
            <JudgeButtons
              yes={game.judge!.yes}
              no={game.judge!.no}
              onYes={() => (config.mode === 'individuals' && turn.guesserScores ? claim() : judge(true))}
              onNo={() => judge(false)}
            />
          ))}

        {revealed && (
          <div className="pop flex flex-wrap items-center justify-center gap-x-[1.6rem] gap-y-4 text-center max-sm:sticky max-sm:bottom-2 max-sm:z-20 max-sm:w-full max-sm:gap-y-2 max-sm:bg-[radial-gradient(closest-side,var(--color-stage)_55%,transparent)] max-sm:py-2 short:gap-y-1">
            <p className="m-0 text-[1.1rem] font-medium short:text-[.95rem]">{game.reveal(item)}</p>
            <Button
              data-focus
              data-key="main"
              className="min-h-[3.6rem] px-[2.2rem] text-[1.2rem] short:min-h-12"
              onClick={advance}
            >
              {last ? 'شوفوا مين كسب' : 'اللي بعده'}
            </Button>
          </div>
        )}

        {phase === 'standings' && (
          <section className="flex w-full max-w-[34rem] flex-col items-center gap-4 py-4 text-center short:col-span-2 short:gap-2 short:py-0">
            <h2 className="pop m-0 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-tight font-normal text-gold short:text-[1.6rem]">
              الترتيب بعد الجولة {num(turn.round + 1)}
            </h2>
            <Standings contestants={contestants} />
            <Button
              data-focus
              data-key="main"
              className="min-h-[3.6rem] px-[3rem] text-[1.2rem] short:min-h-12"
              onClick={next}
            >
              كمّلوا
            </Button>
          </section>
        )}
      </PlayLayout>
      <PauseDialog />
    </>
  )
}

export default function Play() {
  const session = useSession((s) => s.session)
  if (!session) return <Navigate to="/" replace />
  if (session.phase === 'finished') return <Navigate to="/results" replace />
  // A restarted game must not inherit anything from the one before.
  return <Game key={session.id} session={session} />
}
