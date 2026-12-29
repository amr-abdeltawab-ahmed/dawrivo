import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import App from './App'

afterEach(cleanup)

function open(path: string) {
  window.history.pushState(null, '', path)
  render(<App />)
}

test('home shows the brand', () => {
  open('/')
  expect(screen.getByRole('heading', { level: 1, name: 'دوريفو' })).toBeTruthy()
  expect(screen.getByText('كل دور له حكاية')).toBeTruthy()
})

test('an unknown address shows the not-found page', () => {
  open('/no-such-page')
  expect(screen.getByRole('heading', { level: 1, name: 'المشهد ده مش موجود' })).toBeTruthy()
})
