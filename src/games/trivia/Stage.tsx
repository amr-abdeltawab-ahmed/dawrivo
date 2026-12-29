import { Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import type { Phase } from '@/engine/types'
import { clip } from '@/lib/audio'
import { useSettings } from '@/store/settings'
import Question from '../Question'
import type { ChoiceItem, Media } from '../types'

/** The button of an audio question. The sound stops when the turn ends or the Stage goes away. */
function Listen({ media, phase }: { media: Media; phase: Phase }) {
  const muted = useSettings((s) => !s.sound || !s.volume)
  const [blocked, setBlocked] = useState(false)
  const sound = useRef<ReturnType<typeof clip>>(null)

  useEffect(() => {
    const current = clip(media.src, () => setBlocked(true))
    sound.current = current
    return () => current.stop()
  }, [media.src, phase])

  return (
    <div className="flex flex-col items-center gap-2 short:gap-1">
      <Button
        className="min-h-[4.4rem] px-[2.6rem] text-[1.4rem] short:min-h-12 short:text-[1rem]"
        aria-describedby="sound-alt"
        onClick={() => {
          setBlocked(false)
          sound.current?.play()
        }}
      >
        <Volume2 aria-hidden="true" className="me-2 inline size-[1.3em] align-middle" />
        اسمعوا الصوت
      </Button>
      <span id="sound-alt" className="sr-only">
        {media.alt}
      </span>
      {(muted || blocked) && (
        <p role="alert" className="m-0 font-bold text-gold short:text-[.83rem]">
          شغّلوا الصوت من الإعدادات عشان تسمعوا السؤال
        </p>
      )}
    </div>
  )
}

export default function Stage({ item, phase }: { item: ChoiceItem; phase: Phase }) {
  return (
    <>
      <Question text={item.prompt} />
      {item.media?.kind === 'audio' && <Listen media={item.media} phase={phase} />}
    </>
  )
}
