type Props = { yes: string; no: string; onYes: () => void; onNo: () => void }

const button =
  'ans min-h-[4.8rem] max-w-[24rem] flex-[1_1_14rem] px-4 text-[1.35rem] font-extrabold short:min-h-[3.2rem] short:text-[1.1rem]'

export default function JudgeButtons({ yes, no, onYes, onNo }: Props) {
  return (
    <div className="flex w-full flex-wrap justify-center gap-4">
      <button
        type="button"
        data-key="1"
        onClick={onYes}
        className={`${button} bg-[linear-gradient(180deg,#2fd6c8,#12938a)] text-[#04221f] shadow-[0_.36rem_0_#0a5550]`}
      >
        {yes}
      </button>
      <button
        type="button"
        data-key="2"
        onClick={onNo}
        className={`${button} bg-[linear-gradient(180deg,#d9213a,#a01026)] text-white shadow-[0_.36rem_0_#57070f]`}
      >
        {no}
      </button>
    </div>
  )
}
