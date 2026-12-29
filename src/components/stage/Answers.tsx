import { Check, X } from 'lucide-react'

type Props = {
  options: string[]
  picked?: string
  correct?: string
  revealed: boolean
  /** truth: two large answers in fixed order. image: narrow columns beside a picture. */
  variant: 'list' | 'truth' | 'image'
  onPick: (option: string) => void
  disabled?: boolean
}

const letters = ['أ', 'ب', 'ج', 'د']
const columns = {
  list: 'grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] short:grid-cols-2',
  truth: 'grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))]',
  image: 'grid-cols-[repeat(auto-fit,minmax(min(9.5rem,100%),1fr))]',
}
const face = (from: string, to: string, edge: string) =>
  [`linear-gradient(180deg,${from},${to})`, `0 .3rem 0 ${edge}, inset 0 0 0 .08rem rgba(255,213,107,.4)`] as const
const plain = face('#5a1622', '#3a0c15', '#1c0509')
const truth = [face('#159b92', '#0b6b65', '#053f3b'), face('#d9213a', '#a01026', '#57070f')]

export default function Answers({ options, picked, correct, revealed, variant, onPick, disabled }: Props) {
  const large = variant === 'truth'
  return (
    <div className={`grid w-full gap-[.8rem] short:gap-2 ${columns[variant]}`}>
      {options.map((option, i) => {
        const right = revealed && option === correct
        const wrong = revealed && option === picked && !right
        const [background, boxShadow] = right
          ? [
              'linear-gradient(180deg,#ffe59a,#f5b431)',
              '0 .3rem 0 var(--color-gold-edge), 0 0 3rem rgba(255,200,80,.6)',
            ]
          : wrong
            ? ['var(--color-wrong)', 'inset 0 0 0 .2rem var(--color-wrong-ring)']
            : large
              ? truth[i]
              : plain
        const Mark = right ? Check : wrong ? X : null
        // In the narrow columns beside a picture the mark sits on the corner, so no word has to make room for it.
        const corner =
          variant === 'image'
            ? `absolute -top-2 -end-1 rounded-full border-[.12rem] border-current p-[.2rem] ${right ? 'bg-gold' : 'bg-wrong'}`
            : 'ms-auto'
        return (
          <button
            key={option}
            type="button"
            data-key={i + 1}
            disabled={disabled || revealed}
            onClick={() => onPick(option)}
            className={`ans relative flex items-center gap-4 px-[1.2rem] py-[.7rem] font-bold max-sm:gap-3 max-sm:px-4 short:py-1 ${large ? 'min-h-[7.4rem] justify-center text-[2.4rem] short:min-h-[4rem] short:text-[1.8rem]' : 'min-h-[4.3rem] text-start text-[1.2rem] short:min-h-[3.2rem] short:text-base'} ${right ? 'text-gold-ink' : ''} ${revealed && !right && !wrong ? 'opacity-50' : ''}`}
            style={{ background, boxShadow }}
          >
            {!large && (
              <span
                aria-hidden="true"
                className={`font-display text-[1.7rem] leading-tight font-normal ${right ? 'text-velvet' : 'text-gold'}`}
              >
                {letters[i]}
              </span>
            )}
            <span className="min-w-0 break-words">{option}</span>
            {Mark && (
              <>
                <Mark aria-hidden="true" strokeWidth={3.5} className={`size-[1.5rem] flex-none ${corner}`} />
                <span className="sr-only">{right ? '(الإجابة الصح)' : '(إجابة غلط)'}</span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}
