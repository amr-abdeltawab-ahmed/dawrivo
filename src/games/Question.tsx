const sizes = {
  choice: 'text-[clamp(2.1rem,4.6vw,3.7rem)]',
  judged: 'text-[clamp(2.8rem,7vw,5.4rem)]',
  picture: 'text-[2rem]',
}

/** The question heading of every Stage. PlayLayout shrinks it on low screens. */
export default function Question({ text, size = 'choice' }: { text: string; size?: keyof typeof sizes }) {
  return <h2 className={`m-0 font-display leading-[1.35] font-normal text-balance ${sizes[size]}`}>{text}</h2>
}
