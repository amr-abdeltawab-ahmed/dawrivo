import { useId, type CSSProperties } from 'react'
import { num } from '@/components/num'

type Props = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  disabled?: boolean
  onChange: (value: number) => void
}

export default function Slider({ label, value, min, max, step = 1, disabled, onChange }: Props) {
  const id = useId()
  return (
    <div className={`rounded-button bg-[rgba(40,10,16,.72)] px-[1.2rem] py-[1.1rem] ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[1.1rem] font-bold">
          {label}
        </label>
        <output htmlFor={id} className="font-display text-[2.1rem] leading-none text-gold">
          {num(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        disabled={disabled}
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={num(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </div>
  )
}
