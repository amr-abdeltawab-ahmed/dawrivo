import Question from '../Question'
import type { SpeedItem } from '../types'

export default function Stage({ item }: { item: SpeedItem }) {
  return <Question text={item.challenge} size="judged" />
}
