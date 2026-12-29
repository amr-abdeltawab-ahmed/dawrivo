import { useState } from 'react'
import { useNavigate } from 'react-router'
import { num } from '@/components/num'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import { useSession } from '@/store/session'

const wide = 'min-h-[3.6rem] w-64 short:min-h-12'
const step = 'ghost min-h-12 min-w-16 text-[1rem]'

/** "استراحة شاي": open whenever the game is paused, whatever paused it. */
export default function PauseDialog() {
  const session = useSession((s) => s.session)
  const { resume, rematch, adjust } = useSession.getState()
  const navigate = useNavigate()
  const [view, setView] = useState<'menu' | 'score' | 'restart'>('menu')
  if (!session) return null

  const close = () => (view === 'menu' ? resume() : setView('menu'))
  return (
    <Dialog open={session.paused} title="استراحة شاي" onClose={close}>
      {view === 'menu' && (
        <>
          <Button data-key="p" className="min-h-16 w-64 text-[1.25rem] short:min-h-12" onClick={resume}>
            كمّلوا السهرة
          </Button>
          <Button variant="ghost" className={wide} onClick={() => setView('score')}>
            عدّلوا النقط
          </Button>
          <Button variant="ghost" className={wide} onClick={() => setView('restart')}>
            ابدأوا من الأول
          </Button>
          <Button variant="ghost" className={wide} onClick={() => navigate('/')}>
            اخرجوا للرئيسية
          </Button>
        </>
      )}
      {view === 'score' && (
        <>
          <ul className="m-0 flex w-[min(28rem,100%)] list-none flex-col gap-3 p-0">
            {session.contestants.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 text-start font-bold break-words">{c.name}</span>
                <button type="button" className={step} onClick={() => adjust(c.id, -50)}>
                  <span aria-hidden="true">−{num(50)}</span>
                  <span className="sr-only">انقصوا ٥٠ من {c.name}</span>
                </button>
                <output className="min-w-16 font-display text-[1.9rem] text-gold">{num(c.score)}</output>
                <button type="button" className={step} onClick={() => adjust(c.id, 50)}>
                  <span aria-hidden="true">+{num(50)}</span>
                  <span className="sr-only">زوّدوا ٥٠ لـ{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <Button className={wide} onClick={() => setView('menu')}>
            تمام
          </Button>
        </>
      )}
      {view === 'restart' && (
        <>
          <p className="m-0 max-w-[30rem] text-[1.1rem] text-balance">النقط هتتمسح وتبدأوا من الأول بأسئلة جديدة.</p>
          <Button className={wide} onClick={() => setView('menu')}>
            لأ، كمّلوا
          </Button>
          <Button
            variant="ghost"
            className={wide}
            onClick={() => {
              setView('menu')
              rematch()
            }}
          >
            أيوه، من الأول
          </Button>
        </>
      )}
    </Dialog>
  )
}
