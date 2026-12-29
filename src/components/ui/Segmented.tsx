import { useId } from 'react'
import { num } from '@/components/num'

type Props = {
  label: string
  value: number
  options: number[]
  onChange: (value: number) => void
  disabled?: (option: number) => boolean
  /** Words instead of numbers, set smaller. */
  format?: (option: number) => string
}

export default function Segmented({ label, value, options, onChange, disabled, format }: Props) {
  const labelId = useId()
  return (
    <div role="group" aria-labelledby={labelId}>
      <h3 id={labelId} className="m-0 mb-2 text-base font-bold">
        {label}
      </h3>
      <div className="flex gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            disabled={disabled?.(option)}
            onClick={() => onChange(option)}
            className={`min-h-[3.2rem] flex-1 rounded-[.8rem] font-display leading-none disabled:opacity-40 ${format ? 'text-[1.4rem]' : 'text-[2.1rem]'} ${option === value ? 'bg-gold text-gold-ink' : 'bg-ink/12'}`}
          >
            {format?.(option) ?? num(option)}
          </button>
        ))}
      </div>
    </div>
  )
}
