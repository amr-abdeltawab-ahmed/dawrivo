import type { ReactNode } from 'react'
import Beams from './Beams'

type Props = {
  /** Two buttons around a block holding an h1 and a small line. */
  header: ReactNode
  /** TimerRing, or Verdict once answered. */
  timer?: ReactNode
  /** The question (an h2) and anything that belongs with it. */
  prompt?: ReactNode
  /** Answers, judge buttons, the fact and the next button. */
  children?: ReactNode
  lecterns: ReactNode
  /** On a wide screen the timer stands beside the prompt: for a game whose prompt holds a picture. */
  beside?: boolean
}

/** The frame of a turn. On a low screen the timer moves beside the question, so nothing scrolls. */
export default function PlayLayout({ header, timer, prompt, children, lecterns, beside }: Props) {
  return (
    <main className="safe relative flex min-h-dvh flex-col overflow-clip px-6 pt-[1.2rem] max-sm:px-[.9rem] max-sm:pt-[.8rem] short:px-4 short:pt-2">
      <Beams inset="16%" />
      <header className="relative z-10 mx-auto flex w-full max-w-[88rem] items-center justify-between gap-3 text-center short:[&_h1]:text-[1.25rem] short:[&_h1]:leading-snug short:[&_h1+*]:block short:[&_h1+*]:text-xs">
        {header}
      </header>
      <div
        className={`relative z-10 mx-auto flex w-full max-w-[74rem] flex-1 flex-col items-center justify-center gap-[1.2rem] pt-[.6rem] pb-[1.4rem] max-sm:gap-[.65rem] max-sm:pb-2 short:grid short:grid-cols-[auto_minmax(0,1fr)] short:content-center short:gap-x-4 short:gap-y-2 short:py-1 tv:gap-[.8rem] tv:pb-3 ${beside ? 'lg:flex-row lg:flex-wrap lg:content-center lg:gap-x-12' : ''}`}
      >
        {timer}
        {prompt && (
          <div
            className={`flex w-full flex-col items-center gap-[1.2rem] text-center max-sm:gap-[.8rem] short:gap-1 short:[&_h2]:text-[1.6rem] short:[&_h2]:leading-snug ${timer ? '' : 'short:col-span-2'} ${beside ? 'lg:w-[min(30rem,52vh)]' : ''}`}
          >
            {prompt}
          </div>
        )}
        {/* On a phone the children join the column, so the sticky next button can use its whole height. */}
        <div className="flex w-full flex-col items-center gap-[1.2rem] max-sm:contents short:col-span-2 short:gap-2">
          {children}
        </div>
      </div>
      <div className="relative z-10 pt-4 max-sm:pt-1 short:pt-0">{lecterns}</div>
    </main>
  )
}
