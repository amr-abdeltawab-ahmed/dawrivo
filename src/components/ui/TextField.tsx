import { useId, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string }

/** A labelled text input; className goes on the wrapper. */
export default function TextField({ label, className = '', ...props }: Props) {
  const id = useId()
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1 block text-[.88rem] font-bold">
        {label}
      </label>
      <input
        id={id}
        className="min-h-12 w-full rounded-[.9rem] border-[.09rem] border-ink/32 bg-black/35 px-4 text-base placeholder:text-ink/60"
        {...props}
      />
    </div>
  )
}
