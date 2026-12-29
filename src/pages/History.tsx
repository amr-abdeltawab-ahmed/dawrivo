import { Crown } from 'lucide-react'
import { useState } from 'react'
import Layout from '@/components/Layout'
import { num } from '@/components/num'
import { colors } from '@/components/stage/colors'
import Button from '@/components/ui/Button'
import Confirm from '@/components/ui/Confirm'
import { ranking } from '@/engine/scoring'
import { getGame } from '@/games'
import { useHistory, type MatchRecord } from '@/store/history'

const date = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeStyle: 'short' })

function Record({ record }: { record: MatchRecord }) {
  const when = date.format(record.finishedAt)
  return (
    <li className="rounded-card bg-[rgba(40,10,16,.72)] p-[1.3rem] shadow-[inset_0_0_0_.09rem_rgba(255,213,107,.3)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="m-0 text-[.94rem] font-bold">{when}</h2>
          <p className="m-0 text-[.94rem] text-ink-soft">
            {record.games.map((id) => getGame(id)?.name ?? 'لعبة قديمة').join('، ')}
          </p>
        </div>
        <Button
          variant="ghost"
          aria-label={`امسحوا سهرة ${when}`}
          onClick={() => useHistory.getState().remove(record.id)}
        >
          امسحوها
        </Button>
      </div>
      <ol className="m-0 mt-3 flex list-none flex-col gap-1 p-0">
        {ranking(record.standings).map((c, i) => (
          <li key={i} className="flex items-center gap-3">
            <span className="w-6 font-display text-[1.5rem]">{num(c.rank)}</span>
            <span className="min-w-0 font-bold break-words" style={{ color: colors[c.color]?.[0] }}>
              {c.name}
            </span>
            {c.rank === 1 && (
              <>
                <Crown aria-hidden="true" className="size-5 flex-none text-gold" />
                <span className="sr-only">(الكسبان)</span>
              </>
            )}
            <span className="ms-auto font-display text-[1.5rem]">{num(c.score)}</span>
          </li>
        ))}
      </ol>
    </li>
  )
}

export default function History() {
  const records = useHistory((s) => s.records)
  const [asking, setAsking] = useState(false)
  return (
    <Layout title="سهرات فاتت">
      <p className="m-0 mb-4 text-[.94rem] text-ink-soft">السجل ده محفوظ على الجهاز ده بس.</p>
      {records.length ? (
        <>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(24rem,100%),1fr))] items-start gap-4 p-0">
            {records.map((record) => (
              <Record key={record.id} record={record} />
            ))}
          </ul>
          <Button variant="ghost" className="mt-6 min-h-12" onClick={() => setAsking(true)}>
            امسحوا السجل كله
          </Button>
        </>
      ) : (
        <p className="m-0 text-[1.3rem] font-bold">لسه مفيش سهرات. ابدأوا أول واحدة!</p>
      )}
      <Confirm
        open={asking}
        text="كل السهرات اللي فاتت هتتمسح من الجهاز."
        yes="امسحوا الكل"
        no="لأ، سيبوها"
        onYes={() => {
          useHistory.getState().clear()
          setAsking(false)
        }}
        onNo={() => setAsking(false)}
      />
    </Layout>
  )
}
