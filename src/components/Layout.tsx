import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { buttonClass } from './ui/button-class'

type Props = { title: string; onBack?: () => void; children: ReactNode }

/** The frame of every page except Home: its title, a way back and the heading. */
export default function Layout({ title, onBack, children }: Props) {
  const back = buttonClass('ghost', 'min-h-12')
  return (
    <main className="safe mx-auto max-w-[84rem] px-6 pt-[1.4rem] pb-12 max-sm:px-4">
      <title>{`${title} | دوريفو`}</title>
      <header className="mb-6 flex flex-wrap items-center gap-4">
        {onBack ? (
          <button type="button" onClick={onBack} className={back}>
            رجوع
          </button>
        ) : (
          <Link to="/" className={back}>
            رجوع
          </Link>
        )}
        <h1 className="m-0 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-tight font-normal text-gold">
          {title}
        </h1>
      </header>
      {children}
    </main>
  )
}
