import BulbFrame from '@/components/stage/BulbFrame'

/** The theatre sign: the name inside a frame of bulbs. */
export default function Logo() {
  return (
    <BulbFrame className="max-w-full rounded-sign shadow-[0_0_5rem_rgba(255,170,50,.35),0_1.5rem_3rem_rgba(0,0,0,.6)]">
      <div className="rounded-panel bg-[radial-gradient(circle_at_50%_20%,#a5142a,#4d0914)] px-5 pt-[.2rem] pb-4 text-center sm:px-[3.4rem]">
        {/* The lower bound follows the viewport too, so the name fits at 320px. */}
        <h1 className="m-0 font-display text-[length:clamp(min(6rem,23vw),13vw,9.4rem)] leading-[1.2] font-normal text-gold [text-shadow:0_.06em_0_#b3590f,0_.1em_0_#5a1208,0_.18em_.3em_rgba(0,0,0,.6)]">
          دوريفو
        </h1>
        <p className="m-0 font-bold text-[#ffe9bd]">كل دور له حكاية</p>
        <p className="m-0 text-[.88rem] text-balance text-[#ffe9bd]">سبع ألعاب، شاشة واحدة، وعيلة بحالها</p>
      </div>
    </BulbFrame>
  )
}
