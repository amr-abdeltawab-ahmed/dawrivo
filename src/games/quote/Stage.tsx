import Question from '../Question'
import type { ChoiceItem } from '../types'

export default function Stage({ item }: { item: ChoiceItem }) {
  return <Question text={item.prompt} />
}
