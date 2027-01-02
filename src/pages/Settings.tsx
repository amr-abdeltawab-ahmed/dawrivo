import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { focusMain } from '@/components/focus'
import Layout from '@/components/Layout'
import { num } from '@/components/num'
import BulbFrame from '@/components/stage/BulbFrame'
import Button from '@/components/ui/Button'
import Chip from '@/components/ui/Chip'
import Slider from '@/components/ui/Slider'
import Switch from '@/components/ui/Switch'
import { games } from '@/games'
import { toggleFullscreen } from '@/hooks/useShortcuts'
import { useSettings } from '@/store/settings'

const heading = 'm-0 font-display text-[2.1rem] font-normal'

function Help() {
  const [id, setId] = useState(games[0]?.id)
  const game = games.find((g) => g.id === id)
  const { hash } = useLocation()
  useEffect(() => {
    if (hash !== '#help') return
    document.getElementById('help')?.scrollIntoView()
    focusMain('#help h2')
  }, [hash])
  return (
    <section id="help" aria-labelledby="help-title" className="grid min-w-0 scroll-mt-4 gap-[1.1rem]">
      <h2 id="help-title" className={heading}>
        إزاي نلعب؟
      </h2>
      <div role="group" aria-label="اختاروا لعبة" className="flex flex-wrap gap-1.5">
        {games.map((g) => (
          <Chip key={g.id} pressed={g.id === id} onClick={() => setId(g.id)}>
            {g.name}
          </Chip>
        ))}
      </div>
      {game && (
        <BulbFrame className="rounded-[1.8rem]">
          <div className="min-h-96 rounded-button bg-[radial-gradient(circle_at_80%_0,#8f1226,#2a0810)] p-[1.8rem] max-sm:p-[1.1rem]">
            <h3 className="m-0 font-display text-5xl leading-tight font-normal text-gold">{game.name}</h3>
            <ol className="m-0 mt-[1.1rem] grid list-none gap-[1.1rem] p-0">
              {game.text.steps.map((step, i) => (
                <li key={step} className="flex items-center gap-4 text-[1.15rem]">
                  <span className="flex size-[3.2rem] flex-none items-center justify-center rounded-full bg-gold font-display text-[1.8rem] text-gold-ink">
                    {num(i + 1)}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-6 font-bold text-[#7ff0e4]">{game.text.score}</p>
          </div>
        </BulbFrame>
      )}
    </section>
  )
}

const shortcuts = [
  ['١ – ٤', 'اختيار الإجابة'],
  ['١ / ٢', 'صح أو كدب، وزراير التحكيم'],
  ['مسافة', 'الزرار الأساسي: افتحوا، اللي بعده'],
  ['P أو Esc', 'استراحة'],
  ['D', 'كارت الدبل'],
  ['H', 'تلميح'],
  ['M', 'كتم الصوت'],
  ['F', 'ملء الشاشة'],
  ['الأسهم و Enter', 'التنقل بالريموت'],
]

/** Nothing to show a finger: hidden where there is only touch. */
function Keys() {
  return (
    <div className="rounded-button bg-[rgba(40,10,16,.72)] px-[1.2rem] py-[1.1rem] touch:hidden">
      <h3 className="m-0 mb-2 text-[1.1rem] font-bold">مفاتيح الكيبورد</h3>
      <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 text-[.94rem]">
        {shortcuts.map(([key, does]) => (
          <div key={key} className="contents">
            <dt>
              <kbd className="inline-block rounded-md bg-ink/12 px-2 font-sans font-bold whitespace-nowrap">{key}</kbd>
            </dt>
            <dd className="m-0">{does}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Settings() {
  const { sound, music, volume, motion, tv, update } = useSettings()
  const navigate = useNavigate()
  // A page opened by its address has nowhere to go back to.
  const fresh = useLocation().key === 'default'
  return (
    <Layout title="كواليس السهرة" onBack={() => (fresh ? navigate('/') : navigate(-1))}>
      <div className="grid grid-cols-1 items-start gap-[1.6rem] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Help />
        <section aria-labelledby="settings-title" className="grid gap-[.9rem]">
          <h2 id="settings-title" className={heading}>
            الإعدادات
          </h2>
          <Switch
            name="المؤثرات الصوتية"
            description="دقّات الوقت وصوت الصح والغلط"
            checked={sound}
            onChange={(value) => update({ sound: value })}
          />
          <Switch
            name="مزيكا القوايم"
            description="بتقف أول ما اللعب يبدأ"
            checked={music}
            onChange={(value) => update({ music: value })}
          />
          <Slider
            label="علو الصوت"
            value={Math.round(volume * 100)}
            min={0}
            max={100}
            step={10}
            disabled={!sound}
            onChange={(value) => update({ volume: value / 100 })}
          />
          <Switch
            name="الأضواء والحركة"
            description="الستارة واللمض والكونفيتي"
            checked={motion}
            onChange={(value) => update({ motion: value })}
          />
          <Switch
            name="وضع التلفزيون"
            description="خط وأزرار أكبر للقعدة البعيدة"
            checked={tv}
            onChange={(value) => update({ tv: value })}
          />
          {document.fullscreenEnabled && (
            <Button variant="ghost" className="min-h-12 text-[1rem]" onClick={toggleFullscreen}>
              ملء الشاشة
            </Button>
          )}
          <Keys />
        </section>
      </div>
    </Layout>
  )
}
