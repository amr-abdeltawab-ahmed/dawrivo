import Question from '../Question'
import type { TruthItem } from '../types'

export default function Stage({ item }: { item: TruthItem }) {
  return <Question text={item.statement} />
}
