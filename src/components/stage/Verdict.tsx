/** Takes the timer's place when the answer is shown. */
export default function Verdict({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <div className="pop flex min-h-[8.6rem] flex-col justify-center text-center max-sm:min-h-0 short:min-h-0">
      <p
        className={`m-0 font-display text-[clamp(3rem,6vw,4.6rem)] leading-[1.15] [text-shadow:0_0_3rem_currentColor] short:text-[2rem] ${ok ? 'text-gold' : 'text-time-low-soft'}`}
      >
        {title}
      </p>
      <p className="m-0 text-[1.3rem] font-extrabold short:text-[.95rem]">{detail}</p>
    </div>
  )
}
