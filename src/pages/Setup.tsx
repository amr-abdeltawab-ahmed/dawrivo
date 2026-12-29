import { X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Layout from '@/components/Layout'
import { num } from '@/components/num'
import BulbFrame from '@/components/stage/BulbFrame'
import { colors } from '@/components/stage/colors'
import Button from '@/components/ui/Button'
import Chip from '@/components/ui/Chip'
import Confirm from '@/components/ui/Confirm'
import Segmented from '@/components/ui/Segmented'
import Switch from '@/components/ui/Switch'
import type { Entry, Level } from '@/engine/types'
import { roundCounts } from '@/engine/queue'
import { games, getGame } from '@/games'
import { useSession } from '@/store/session'
import { categoriesOf, filterOf, LIMITS, partyGames, roundChoice, secondsChoice, useSetup } from '@/store/setup'
import NotFound from './NotFound'

const remove = 'ghost inline-flex size-12 flex-none items-center justify-center'
const nameInput =
  'w-full min-w-0 border-0 border-b-[.12rem] border-dashed border-ink/35 bg-transparent p-0 font-display'

function cardStyle(color: number) {
  const [bright, deep] = colors[color]
  return {
    background: `linear-gradient(180deg, ${deep}, #1c0a0e 78%)`,
    boxShadow: `inset 0 .3rem 0 ${bright}, 0 1rem 2rem rgba(0,0,0,.4)`,
  }
}

function TeamCard({ team, canRemove }: { team: Entry; canRemove: boolean }) {
  const { rename, remove: removeTeam, addPlayer, removePlayer } = useSetup.getState()
  // Kept with the card, so a half-typed name stays with its own team (D5).
  const [draft, setDraft] = useState('')
  const color = colors[team.color][0]
  const full = team.players.length >= LIMITS.players.max
  const add = () => {
    if (!draft.trim() || full) return
    addPlayer(team.id, draft)
    setDraft('')
  }
  return (
    <li className="rounded-card p-[1.3rem]" style={cardStyle(team.color)}>
      <div className="flex items-center gap-[.7rem]">
        <label className="min-w-0 flex-1">
          <span className="block text-[.88rem] font-bold" style={{ color }}>
            اسم الفريق
          </span>
          <input
            className={`${nameInput} min-h-[3.4rem] text-[2rem]`}
            value={team.name}
            maxLength={LIMITS.teams.name}
            onChange={(event) => rename(team.id, event.target.value)}
          />
        </label>
        {canRemove && (
          <button type="button" aria-label="امسح الفريق" className={remove} onClick={() => removeTeam(team.id)}>
            <X aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
      <ul className="my-4 flex min-h-12 list-none flex-wrap content-start gap-2 p-0">
        {team.players.map((player) => (
          <li key={player.id}>
            <button
              type="button"
              aria-label={`امسح ${player.name}`}
              onClick={() => removePlayer(team.id, player.id)}
              className="pop flex min-h-12 items-center gap-2 rounded-[2rem] bg-ink/13 px-4 text-[.83rem] font-bold"
            >
              {player.name}
              <span aria-hidden="true" className="opacity-75">
                ×
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          aria-label="اسم لاعب جديد"
          placeholder={full ? 'الفريق كمل' : 'ضيف لاعب…'}
          disabled={full}
          value={draft}
          maxLength={LIMITS.players.name}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && !event.nativeEvent.isComposing && add()}
          className="min-h-12 min-w-0 flex-1 rounded-[.9rem] border-[.09rem] border-ink/32 bg-black/35 px-4 text-base placeholder:text-ink/60"
        />
        <button
          type="button"
          onClick={add}
          disabled={full}
          className="min-h-12 rounded-[.9rem] px-[1.2rem] text-[.83rem] font-extrabold text-[#210a0c]"
          style={{ background: color }}
        >
          ضيف
        </button>
      </div>
    </li>
  )
}

function PersonCard({ person, canRemove }: { person: Entry; canRemove: boolean }) {
  const { rename, remove: removePerson } = useSetup.getState()
  return (
    <li className="flex items-end gap-[.7rem] rounded-card p-[1.1rem]" style={cardStyle(person.color)}>
      <label className="min-w-0 flex-1">
        <span className="block text-[.88rem] font-bold" style={{ color: colors[person.color][0] }}>
          اسم اللاعب
        </span>
        <input
          className={`${nameInput} min-h-12 text-[1.7rem] placeholder:text-ink/60`}
          placeholder="اكتب الاسم…"
          value={person.name}
          maxLength={LIMITS.individuals.name}
          onChange={(event) => rename(person.id, event.target.value)}
        />
      </label>
      {canRemove && (
        <button type="button" aria-label="امسح اللاعب" className={remove} onClick={() => removePerson(person.id)}>
          <X aria-hidden="true" className="size-5" />
        </button>
      )}
    </li>
  )
}

function Contestants() {
  const mode = useSetup((s) => s.mode)
  const list = useSetup((s) => s[s.mode])
  const { add, update } = useSetup.getState()
  const teams = mode === 'teams'
  const { min, max } = LIMITS[mode]
  const Card = teams
    ? (entry: Entry) => <TeamCard key={entry.id} team={entry} canRemove={list.length > min} />
    : (entry: Entry) => <PersonCard key={entry.id} person={entry} canRemove={list.length > min} />
  return (
    <section aria-label={teams ? 'الفرق' : 'اللاعيبة'} className="flex flex-col gap-4">
      <div role="group" aria-label="طريقة اللعب" className="flex flex-wrap gap-2">
        <Chip pressed={teams} onClick={() => update({ mode: 'teams' })}>
          فرق
        </Chip>
        <Chip pressed={!teams} onClick={() => update({ mode: 'individuals' })}>
          كل واحد لنفسه
        </Chip>
      </div>
      <ul
        className={`m-0 grid list-none items-start gap-[1.1rem] p-0 ${teams ? 'grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))]' : 'grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))]'}`}
      >
        {list.map(Card)}
        {list.length < max && (
          <li className="grid self-stretch">
            <button
              type="button"
              onClick={add}
              className={`rounded-card border-[.14rem] border-dashed border-gold-bright/50 text-[1.15rem] font-extrabold text-gold-bright ${teams ? 'min-h-28' : 'min-h-24'}`}
            >
              {teams ? '+ فريق كمان' : '+ لاعب كمان'}
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}

const levels = ['منوّع', 'سهل', 'متوسط', 'صعب']

/** Level, and the categories of a game played alone. What would leave too few questions is locked. */
function Filters({ ids }: { ids: string[] }) {
  const setup = useSetup()
  const fits = (patch: Partial<typeof setup>) => roundChoice({ ...setup, ...patch }, ids).options.length > 0
  const single = ids.length === 1 ? ids[0] : undefined
  const all = single ? categoriesOf(single) : []
  const chosen = (single && filterOf(setup, ids).categories) || all
  const toggled = (category: string) => {
    const next = all.filter((c) => (c === category ? !chosen.includes(c) : chosen.includes(c)))
    return { categories: { ...setup.categories, [single!]: next } }
  }
  // Locked: the last one, and one whose removal leaves too few. Adding is always fine.
  const fitsNow = fits({})
  const locked = (c: string) => chosen.includes(c) && (chosen.length === 1 || (fitsNow && !fits(toggled(c))))
  const thinLevel = (level: number) => level !== setup.level && !fits({ level: level as 0 | Level })
  return (
    <>
      <div>
        <Segmented
          label="مستوى الأسئلة"
          value={setup.level}
          options={[0, 1, 2, 3]}
          format={(level) => levels[level]}
          disabled={thinLevel}
          onChange={(level) => setup.update({ level: level as 0 | Level })}
        />
        {[0, 1, 2, 3].some(thinLevel) && <p className="m-0 mt-2 text-[.83rem]">المستوى المقفول أسئلته مش كفاية.</p>}
      </div>
      {all.length > 1 && (
        <div role="group" aria-label="أنواع الأسئلة">
          <h3 className="m-0 mb-2 text-base font-bold">أنواع الأسئلة</h3>
          <div className="flex flex-wrap gap-2">
            {all.map((c) => (
              <Chip key={c} pressed={chosen.includes(c)} disabled={locked(c)} onClick={() => setup.update(toggled(c))}>
                {c}
              </Chip>
            ))}
          </div>
          {all.some(locked) && (
            <p className="m-0 mt-2 text-[.83rem]">
              {chosen.length === 1 ? 'لازم نوع واحد على الأقل.' : 'النوع المقفول ماينفعش يتشال: الأسئلة مش هتكفّي.'}
            </p>
          )}
        </div>
      )}
    </>
  )
}

function Form({ only }: { only?: string }) {
  const setup = useSetup()
  const navigate = useNavigate()
  const unfinished = useSession((s) => !!s.session && s.session.phase !== 'finished')
  const [asking, setAsking] = useState(false)

  const chosen = only ? [only] : partyGames(setup)
  // A saved choice can name too few of the games there are now.
  const ids = only || chosen.length >= 2 ? chosen : games.map((g) => g.id)
  const single = ids.length === 1 ? getGame(ids[0]) : undefined
  const { options, value } = roundChoice(setup, ids)
  const timed = single ?? ids.map((id) => getGame(id)!).find((g) => g.answer === 'choice')
  const times = timed?.seconds ?? []
  const judged = single?.answer === 'judge'
  const counts = roundCounts(!single)
  const filtered = Object.keys(filterOf(setup, ids)).length > 0

  const toggle = (id: string) => {
    const next = games.map((g) => g.id).filter((other) => (other === id ? !ids.includes(id) : ids.includes(other)))
    if (next.length >= 2) setup.update({ games: next })
  }
  const start = () => {
    if (useSession.getState().start(ids)) navigate('/play')
  }

  return (
    <Layout title="مين ضد مين؟">
      <div className="grid grid-cols-1 items-start gap-[1.6rem] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Contestants />
        <BulbFrame className="rounded-[1.8rem] lg:mt-16">
          <div className="flex flex-col gap-[1.3rem] rounded-button bg-[radial-gradient(circle_at_50%_0,#8f1226,#2a0810)] p-[1.4rem]">
            <div>
              <span className="font-bold text-[#ffe0a3]">هتلعبوا</span>
              <h2 className="m-0 font-display text-[2.8rem] leading-tight font-normal text-gold">
                {single ? single.name : 'سهرة كاملة'}
              </h2>
              <p className="m-0 mt-1">{single ? single.text.rule : 'كل جولة لعبة مختلفة.'}</p>
            </div>

            {!only && (
              <div role="group" aria-label="ألعاب السهرة">
                <h3 className="m-0 mb-2 text-base font-bold">ألعاب السهرة</h3>
                <div className="flex flex-wrap gap-2">
                  {games.map((g) => (
                    <Chip key={g.id} pressed={ids.includes(g.id)} onClick={() => toggle(g.id)}>
                      {g.name}
                    </Chip>
                  ))}
                </div>
                {ids.length === 2 && <p className="m-0 mt-2 text-[.83rem]">أقل حاجة لعبتين.</p>}
              </div>
            )}

            {value ? (
              <div>
                <Segmented
                  label="عدد الجولات"
                  value={value}
                  options={counts}
                  disabled={(rounds) => !options.includes(rounds)}
                  onChange={(rounds) => setup.update(single ? { rounds } : { partyRounds: rounds })}
                />
                {options.length < counts.length && (
                  <p className="m-0 mt-2 text-[.83rem]">الجولات على قد الأسئلة، عشان مفيش سؤال يتكرر.</p>
                )}
              </div>
            ) : (
              <p role="alert" className="m-0 font-bold">
                الأسئلة مش كفاية. وسّعوا المستوى أو الأنواع، أو قللوا المتسابقين.
              </p>
            )}

            {times.length > 1 && (
              <Segmented
                label={single ? 'وقت السؤال بالثواني' : 'وقت الأسئلة بالثواني'}
                value={secondsChoice(setup, ids)}
                options={times}
                onChange={(seconds) =>
                  setup.update(judged ? { gameSeconds: { ...setup.gameSeconds, [single.id]: seconds } } : { seconds })
                }
              />
            )}

            <details>
              <summary className="min-h-12 cursor-pointer content-center font-bold">
                إعدادات أكتر
                {filtered && <span className="font-medium text-gold"> (أسئلة متفلترة)</span>}
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <Filters ids={ids} />
                <Segmented
                  label="نقط الإجابة الصح"
                  value={setup.rules.correct}
                  options={[50, 100, 200]}
                  onChange={(correct) =>
                    setup.update({ rules: { ...setup.rules, correct: correct as 50 | 100 | 200 } })
                  }
                />
                <Switch
                  name="زيادة على السرعة"
                  description={`لحد ${num(setup.rules.correct)} نقطة للي يجاوب بسرعة`}
                  checked={setup.rules.speedBonus}
                  onChange={(speedBonus) => setup.update({ rules: { ...setup.rules, speedBonus } })}
                />
                <Switch
                  name="كارت الدبل"
                  description="مرة واحدة في السهرة، ونقط الدور ×٢"
                  checked={setup.rules.doubleCard}
                  onChange={(doubleCard) => setup.update({ rules: { ...setup.rules, doubleCard } })}
                />
              </div>
            </details>

            <Button
              className="min-h-[4.2rem] text-[1.35rem] disabled:opacity-50"
              disabled={!value}
              onClick={() => (unfinished ? setAsking(true) : start())}
            >
              يلا نبدأ
            </Button>
          </div>
        </BulbFrame>
      </div>
      <Confirm
        open={asking}
        text="فيه سهرة لسه ماخلصتش. لو بدأتوا من جديد هتتمسح."
        yes="ابدأوا من جديد"
        no="لأ، سيبوها"
        onYes={start}
        onNo={() => setAsking(false)}
      />
    </Layout>
  )
}

export default function Setup() {
  const { game = '' } = useParams()
  if (game === 'party' ? games.length < 2 : !getGame(game)) return <NotFound />
  return <Form key={game} only={game === 'party' ? undefined : game} />
}
