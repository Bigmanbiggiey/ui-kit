import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LogoChallenge } from './LogoChallenge/LogoChallenge'
import { challengeProgress } from './LogoChallenge/progress'
import { equationStep } from './LogoEquation/equation'
import { LogoEquation } from './LogoEquation/LogoEquation'
import { MockupStage } from './MockupStage/MockupStage'
import { splitLetters } from './ObjectLetters/letters'
import { ObjectLetters } from './ObjectLetters/ObjectLetters'
import { TraceReveal } from './TraceReveal/TraceReveal'

describe('equation steps', () => {
  it('lights one ingredient per step and stops at the result', () => {
    expect(equationStep(-1, 3, 500)).toBe(-1)
    expect(equationStep(0, 3, 500)).toBe(0)
    expect(equationStep(1200, 3, 500)).toBe(2)
    expect(equationStep(99999, 3, 500)).toBe(3)
  })
})

describe('splitLetters', () => {
  it('pulls out the swapped letters and keeps the rest as runs', () => {
    expect(splitLetters('Soko', [1, 3])).toEqual([
      { kind: 'text', text: 'S' },
      { kind: 'glyph', index: 1, char: 'o' },
      { kind: 'text', text: 'k' },
      { kind: 'glyph', index: 3, char: 'o' },
    ])
  })

  it('ignores positions outside the word', () => {
    expect(splitLetters('ab', [5, -1])).toEqual([{ kind: 'text', text: 'ab' }])
  })
})

describe('challengeProgress', () => {
  it('counts posted days and finds the first open one', () => {
    expect(challengeProgress([1, 2, 4], 10)).toEqual({ done: 3, total: 10, percent: 30, next: 3 })
  })

  it('has no next day once finished, and ignores days out of range', () => {
    expect(challengeProgress([1, 2, 3, 9], 3)).toEqual({ done: 3, total: 3, percent: 100, next: null })
  })
})

// The test environment reports reduced motion, so every story renders its finished state.
describe('<TraceReveal>', () => {
  it('shows the photo with alt text and names the finished brand', () => {
    render(<TraceReveal image={{ src: '/a.svg', alt: 'Half an avocado' }} paths={['M0 0 L10 10']} viewBox="0 0 400 500" name="Parachichi" tagline="Juice bar" />)
    expect(screen.getByAltText('Half an avocado')).toBeTruthy()
    expect(screen.getByText('Parachichi')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull() // no replay with reduced motion
  })
})

describe('<LogoEquation>', () => {
  it('reads the idea as one sentence', () => {
    render(<LogoEquation name="Kahawa" parts={[{ label: 'K' }, { label: 'coffee bean' }]} result={<span>mark</span>} />)
    expect(screen.getByText('Kahawa: K plus coffee bean make the logo.')).toBeTruthy()
  })
})

describe('<ObjectLetters>', () => {
  it('gives assistive tech the plain word', () => {
    render(<ObjectLetters as="h3" text="mbao" glyphs={{ 3: <svg /> }} />)
    expect(screen.getByRole('heading', { name: 'mbao' })).toBeTruthy()
  })
})

describe('<MockupStage>', () => {
  it('switches mockups from the tabs', () => {
    render(<MockupStage name="Parachichi" logo={<svg />} kinds={['tote', 'cup']} />)
    const cup = screen.getByRole('tab', { name: 'takeaway cup' })
    expect(cup.getAttribute('aria-selected')).toBe('false')
    fireEvent.click(cup)
    expect(cup.getAttribute('aria-selected')).toBe('true')
  })
})

describe('<LogoChallenge>', () => {
  const days = [
    { day: 1, name: 'Kibanda Grill', idea: 'K + flame', mark: <svg /> },
    { day: 2, name: 'Maji Spa', idea: 'M + drop', mark: <svg /> },
  ]

  it('opens a day and links the next open day to a request', () => {
    render(<LogoChallenge title="10 days" total={10} days={days} requestHref={(d) => `/request?day=${d}`} />)
    expect(screen.getByText('M + drop')).toBeTruthy() // latest day open by default
    fireEvent.click(screen.getByRole('button', { name: 'Day 1: Kibanda Grill' }))
    expect(screen.getByText('K + flame')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Day 3/ }).getAttribute('href')).toBe('/request?day=3')
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('2')
  })
})
