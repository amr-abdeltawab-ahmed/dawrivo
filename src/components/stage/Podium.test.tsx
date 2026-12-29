import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Podium from './Podium'

afterEach(cleanup)

test('equal scores share a rank and the leader stands second', () => {
  const contestants = [
    { id: 'a', name: 'أ', score: 100, color: 0, correct: 1 },
    { id: 'b', name: 'ب', score: 300, color: 1, correct: 3 },
    { id: 'c', name: 'ج', score: 300, color: 2, correct: 3 },
  ]
  render(<Podium contestants={contestants} />)
  const places = screen.getAllByRole('listitem').map((li) => li.textContent.slice(0, 2))
  // [rank, name]: second of the order, then the leader, then the rest.
  expect(places).toEqual(['١ج', '١ب', '٣أ'])
})
