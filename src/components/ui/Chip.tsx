import type { ReactNode } from 'react'

type Props = { pressed: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }

export default function Chip({ pressed, disabled, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-12 rounded-[2rem] px-[1.1rem] text-[.83rem] font-bold disabled:opacity-60 ${pressed ? 'bg-gold text-gold-ink' : 'bg-ink/12'}`}
    >
      {children}
    </button>
  )
}
