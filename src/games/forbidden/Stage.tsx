import { X } from 'lucide-react'
import Question from '../Question'
import type { ForbiddenItem } from '../types'

export default function Stage({ item }: { item: ForbiddenItem }) {
  return (
    <>
      <Question text={item.word} size="judged" />
      <div className="flex flex-col items-center gap-[.8rem] short:gap-1">
        <span className="font-extrabold text-[#ff9aa3] short:text-sm">ممنوع تقول</span>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-[.7rem] p-0 short:gap-2">
          {item.banned.map((word) => (
            <li
              key={word}
              className="flex items-center gap-[.7rem] rounded-[.8rem] bg-[#e01f39] px-[1.4rem] py-[.3rem] font-display text-[1.9rem] text-white short:gap-2 short:px-3 short:py-0 short:text-[1.2rem]"
            >
              <X aria-hidden="true" strokeWidth={4} className="size-[1.1rem] flex-none text-[#4d0510]" />
              {word}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
