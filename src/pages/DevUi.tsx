/* Every component in every state. Development only (see App.tsx). */
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { num } from '@/components/num'
import Answers from '@/components/stage/Answers'
import BulbFrame from '@/components/stage/BulbFrame'
import { colors } from '@/components/stage/colors'
import Confetti from '@/components/stage/Confetti'
import Curtain from '@/components/stage/Curtain'
import JudgeButtons from '@/components/stage/JudgeButtons'
import Lecterns from '@/components/stage/Lecterns'
import PlayLayout from '@/components/stage/PlayLayout'
import Podium from '@/components/stage/Podium'
import TimerRing from '@/components/stage/TimerRing'
import Trophy from '@/components/stage/Trophy'
import Verdict from '@/components/stage/Verdict'
import Button from '@/components/ui/Button'
import { buttonClass } from '@/components/ui/button-class'
import Chip from '@/components/ui/Chip'
import Dialog from '@/components/ui/Dialog'
import Segmented from '@/components/ui/Segmented'
import Slider from '@/components/ui/Slider'
import Switch from '@/components/ui/Switch'
import TextField from '@/components/ui/TextField'

const names = [
  'فريق الكنبة الكبيرة',
  'فريق البلكونة جدًا',
  'عيلة عبد الرحمن',
  'نجوم سطوح الجيران',
  'أحفاد تيتة فاطمة',
  'فريق المطبخ والشاي',
]
const contestants = (count: number) =>
  names.slice(0, count).map((name, i) => ({ id: `c${i}`, name, color: i, score: 540 - i * 90, correct: 6 - i }))

const oceans = ['المحيط الهندي', 'المحيط المتجمد الجنوبي', 'المحيط الهادي', 'المحيط الأطلنطي']

function Question() {
  return (
    <h2 className="m-0 font-display text-[clamp(2.1rem,4.6vw,3.7rem)] leading-[1.35] font-normal text-balance">
      إيه أكبر محيط في العالم؟
    </h2>
  )
}

function Play() {
  const [params] = useSearchParams()
  const [picked, setPicked] = useState<string>()
  const players = contestants(Number(params.get('n')) || 4)
  const revealed = picked !== undefined
  return (
    <PlayLayout
      header={
        <>
          <Button variant="ghost" onClick={() => setPicked(undefined)}>
            استراحة
          </Button>
          <div>
            <h1 className="m-0 font-display text-[1.9rem] leading-[1.45] font-normal text-gold">سين وجيم</h1>
            <span className="text-[.92rem]">الجولة ١ من ٣</span>
          </div>
          <Link to="/dev/ui" className={buttonClass('ghost')}>
            رجوع
          </Link>
        </>
      }
      timer={
        revealed ? (
          <Verdict
            ok={picked === oceans[2]}
            title={picked === oceans[2] ? 'الله عليكم!' : 'مش المرة دي'}
            detail={picked === oceans[2] ? '١٧٠ نقطة لفريق الكنبة' : 'مفيش نقط لفريق الكنبة'}
          />
        ) : (
          <TimerRing fraction={0.93} seconds={19} low={false} />
        )
      }
      prompt={<Question />}
      lecterns={<Lecterns contestants={players} activeId="c0" />}
    >
      <Answers
        variant="list"
        options={oceans}
        picked={picked}
        correct={oceans[2]}
        revealed={revealed}
        onPick={setPicked}
      />
      {revealed && (
        <div className="pop flex flex-wrap items-center justify-center gap-x-[1.6rem] gap-y-2 text-center">
          <p className="m-0 text-[1.1rem] font-medium short:text-[.95rem]">الهادي لوحده أكبر من اليابسة كلها.</p>
          <Button
            className="min-h-[3.6rem] px-[2.2rem] text-[1.2rem] short:min-h-12"
            onClick={() => setPicked(undefined)}
          >
            اللي بعده
          </Button>
        </div>
      )}
    </PlayLayout>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-gold/25 pt-4">
      <h2 className="m-0 font-display text-[2.1rem] font-normal">{title}</h2>
      {children}
    </section>
  )
}

function Gallery() {
  const [dialog, setDialog] = useState(false)
  const [chip, setChip] = useState(0)
  const [seconds, setSeconds] = useState(20)
  const [on, setOn] = useState(true)
  const [volume, setVolume] = useState(70)
  const [name, setName] = useState('')
  const [scene, setScene] = useState(0)
  return (
    <main className="mx-auto flex max-w-[84rem] flex-col gap-8 p-6 max-sm:px-4">
      <Curtain scene={scene} />
      <h1 className="m-0 font-display text-5xl font-normal text-gold">كل المكوّنات</h1>
      <Link to="/dev/ui/play" className={buttonClass('ghost', 'self-start')}>
        شاشة اللعب
      </Link>

      <Block title="الأزرار">
        <div className="flex flex-wrap items-center gap-4">
          <Button>يلا نبدأ</Button>
          <Button variant="ghost">رجوع</Button>
          <Button disabled className="opacity-50">
            مقفول
          </Button>
          <Button onClick={() => setDialog(true)}>افتحوا الاستراحة</Button>
          <Button variant="ghost" onClick={() => setScene(scene + 1)}>
            اقفلوا وافتحوا الستارة
          </Button>
        </div>
        <Dialog open={dialog} title="استراحة شاي" onClose={() => setDialog(false)}>
          <Button className="min-h-16 w-64 text-[1.25rem]" onClick={() => setDialog(false)}>
            كمّلوا السهرة
          </Button>
          <Button variant="ghost" className="min-h-[3.6rem] w-64" onClick={() => setDialog(false)}>
            اخرجوا للرئيسية
          </Button>
        </Dialog>
      </Block>

      <Block title="الاختيارات">
        <div className="flex flex-wrap gap-2">
          {['سين وجيم', 'خمّن الصورة', 'دندنها'].map((label, i) => (
            <Chip key={label} pressed={chip === i} onClick={() => setChip(i)}>
              {label}
            </Chip>
          ))}
        </div>
        <div className="grid max-w-md gap-4">
          <Segmented label="وقت السؤال بالثواني" value={seconds} options={[15, 20, 30]} onChange={setSeconds} />
          <Switch name="المؤثرات الصوتية" description="دقّات الوقت وصوت الصح والغلط" checked={on} onChange={setOn} />
          <Switch
            name="وضع التلفزيون"
            description="خط وأزرار أكبر للقعدة البعيدة"
            checked={!on}
            onChange={() => setOn(!on)}
          />
          <Slider label="علو الصوت" value={volume} min={0} max={100} step={10} onChange={setVolume} />
          <TextField
            label="اسم لاعب جديد"
            placeholder="ضيف لاعب…"
            maxLength={14}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
      </Block>

      <Block title="اللمض والوقت">
        <BulbFrame className="max-w-md rounded-sign">
          <div className="rounded-button bg-[radial-gradient(circle_at_50%_0,#8f1226,#2a0810)] p-6">برواز اللمض</div>
        </BulbFrame>
        <div className="flex flex-wrap gap-8">
          <TimerRing fraction={1} seconds={30} low={false} />
          <TimerRing fraction={0.5} seconds={10} low={false} />
          <TimerRing fraction={0.2} seconds={4} low />
          <TimerRing fraction={0} seconds={0} low />
        </div>
        <div className="flex flex-wrap justify-center gap-12">
          <Verdict ok title="الله عليكم!" detail={`${num(170)} نقطة لفريق الكنبة`} />
          <Verdict ok={false} title="الوقت خلص!" detail="مفيش نقط لفريق الكنبة" />
        </div>
      </Block>

      <Block title="الإجابات">
        <Answers variant="list" options={oceans} revealed={false} onPick={() => {}} />
        <Answers variant="list" options={oceans} picked={oceans[0]} correct={oceans[2]} revealed onPick={() => {}} />
        <Answers variant="list" options={oceans} revealed={false} disabled onPick={() => {}} />
        <Answers variant="truth" options={['صح', 'كدب']} revealed={false} onPick={() => {}} />
        <Answers variant="truth" options={['صح', 'كدب']} picked="كدب" correct="صح" revealed onPick={() => {}} />
        <Answers variant="image" options={['فلوكة', 'يخت', 'عبّارة', 'قارب تجديف']} revealed={false} onPick={() => {}} />
        <JudgeButtons yes="عرفوها!" no="ماعرفوهاش" onYes={() => {}} onNo={() => {}} />
      </Block>

      <Block title="منصّات النقط">
        {[2, 4, 6].map((count) => (
          <Lecterns key={count} contestants={contestants(count)} activeId="c1" />
        ))}
      </Block>

      <Block title="النتيجة">
        <div className="relative flex min-h-64 flex-col items-center justify-center overflow-hidden">
          <Confetti />
          <Trophy />
        </div>
        {[2, 4, 6].map((count) => (
          <Podium key={count} contestants={contestants(count)} />
        ))}
        <Podium contestants={contestants(3).map((c, i) => ({ ...c, score: i < 2 ? 300 : 100 }))} />
        <p className="m-0 text-sm">
          ألوان المتسابقين:{' '}
          {colors.map(([color, deep], i) => (
            <span key={color}>
              <span className="inline-block px-3 text-[#210a0c]" style={{ background: color }}>
                {num(i + 1)}
              </span>
              <span className="me-2 inline-block px-3" style={{ background: deep }}>
                {num(i + 1)}
              </span>
            </span>
          ))}
        </p>
      </Block>
    </main>
  )
}

export default function DevUi() {
  return useLocation().pathname.endsWith('/play') ? <Play /> : <Gallery />
}
