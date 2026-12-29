import { useId } from 'react'

type Props = { name: string; description: string; checked: boolean; onChange: (checked: boolean) => void }

export default function Switch({ name, description, checked, onChange }: Props) {
  const id = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}n`}
      aria-describedby={`${id}d`}
      onClick={() => onChange(!checked)}
      className="ghost flex w-full items-center justify-between gap-4 px-[1.2rem] py-[1.1rem] text-start"
    >
      <span>
        <span id={`${id}n`} className="block text-[1.1rem]">
          {name}
        </span>
        <span id={`${id}d`} className="block text-[.94rem] font-normal text-[#f3d4c4]">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`flex h-[2.1rem] w-[3.6rem] flex-none rounded-[2rem] p-[.22rem] ${checked ? 'justify-end bg-[#159b92]' : 'justify-start bg-[#5b3a3c]'}`}
      >
        <span className="size-[1.66rem] rounded-full bg-ink" />
      </span>
    </button>
  )
}
