import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BuildingExplorer } from './BuildingExplorer/BuildingExplorer'
import { Coverflow } from './Coverflow/Coverflow'
import { FullBleedSlider } from './FullBleedSlider/FullBleedSlider'
import { PlayableHero } from './PlayableHero/PlayableHero'
import { ProductFan } from './ProductFan/ProductFan'
import { RotatingBadge } from './RotatingBadge/RotatingBadge'
import { ScrollTextReveal } from './ScrollTextReveal/ScrollTextReveal'
import { SeatPicker } from './SeatPicker/SeatPicker'
import { seatTotal, toggleSeat } from './SeatPicker/seats'
import { SpecCallouts } from './SpecCallouts/SpecCallouts'

describe('seat helpers', () => {
  const taken = new Set(['A2'])

  it('toggles seats, ignores taken ones and drops the oldest past the limit', () => {
    let s = toggleSeat([], 'A1', taken, 2)
    s = toggleSeat(s, 'A2', taken, 2)
    expect(s).toEqual(['A1'])
    s = toggleSeat(s, 'A3', taken, 2)
    s = toggleSeat(s, 'A4', taken, 2)
    expect(s).toEqual(['A3', 'A4'])
    expect(toggleSeat(s, 'A3', taken, 2)).toEqual(['A4'])
  })

  it('totals by row tier', () => {
    const rows = [
      { label: 'A', seats: 10, tier: 'standard' },
      { label: 'H', seats: 10, tier: 'vip' },
    ]
    expect(seatTotal(['A1', 'A10', 'H3'], rows, { standard: 650, vip: 1200 })).toBe(2500)
  })
})

describe('SeatPicker', () => {
  it('selects seats, blocks taken ones and checks out with the total', () => {
    let result: [string[], number] | undefined
    render(
      <SeatPicker
        rows={[{ label: 'A', seats: 4, tier: 'standard' }]}
        taken={['A2']}
        prices={{ standard: 500 }}
        onCheckout={(seats, total) => (result = [seats, total])}
      />,
    )
    expect(screen.getByRole('button', { name: /row a, seat 2.*taken/i })).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('button', { name: /row a, seat 1,/i }))
    fireEvent.click(screen.getByRole('button', { name: /row a, seat 3,/i }))
    fireEvent.click(screen.getByRole('button', { name: /pay kes 1,000/i }))
    expect(result).toEqual([['A1', 'A3'], 1000])
  })
})

describe('BuildingExplorer', () => {
  it('shows availability for the chosen floor', () => {
    render(
      <BuildingExplorer
        floors={[
          { id: 'g', label: 'Ground', available: 0, total: 4 },
          { id: '1', label: 'Level 1', available: 3, total: 8, price: 'From KES 6M' },
        ]}
        enquireHref={(f) => `https://wa.me/1?text=${f.id}`}
      />,
    )
    fireEvent.keyDown(screen.getByRole('button', { name: /ground: sold out/i }), { key: 'Enter' })
    expect(screen.getByText('Sold out')).toBeTruthy()
    expect(screen.queryByRole('link', { name: /enquire/i })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /level 1: 3 of 8/i }))
    expect(screen.getByRole('link', { name: /enquire/i }).getAttribute('href')).toBe('https://wa.me/1?text=1')
  })
})

describe('Coverflow', () => {
  it('moves with arrow keys and buttons, and announces the position', () => {
    render(<Coverflow label="Passes" items={['a', 'b', 'c']} itemLabel={(x) => x} renderItem={(x) => <span>{x}</span>} />)
    const region = screen.getByRole('region', { name: 'Passes' })
    fireEvent.keyDown(region, { key: 'ArrowRight' })
    expect(within(region).getByText('2 / 3')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('button', { name: 'Next' })).toHaveProperty('disabled', true)
  })
})

describe('FullBleedSlider', () => {
  it('jumps to a slide from its numbered button', () => {
    render(
      <FullBleedSlider
        label="Rooms"
        interval={0}
        slides={[
          { id: '1', image: 'a.png', alt: 'A', title: 'First' },
          { id: '2', image: 'b.png', alt: 'B', title: 'Second' },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Slide 2: Second' }))
    expect(screen.getByRole('heading', { name: 'Second' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /pause slideshow/i })).toBeNull()
  })
})

describe('PlayableHero', () => {
  it('lets anyone skip straight to the reward', () => {
    render(<PlayableHero reward={<p>CODE10</p>} />)
    fireEvent.click(screen.getByRole('button', { name: 'Skip game' }))
    expect(screen.getByRole('status').textContent).toContain('CODE10')
  })
})

describe('ScrollTextReveal', () => {
  it('keeps the sentence readable, with pictures labelled', () => {
    render(<ScrollTextReveal content={['A little', { node: <span />, alt: 'leaf' }, 'piece of nature']} />)
    expect(screen.getByRole('img', { name: 'leaf' })).toBeTruthy()
    expect(screen.getByText('nature')).toBeTruthy()
  })
})

describe('RotatingBadge', () => {
  it('reads its text once as an image label', () => {
    render(<RotatingBadge text="100% natural • no additives • " />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('100% natural , no additives , ')
  })
})

describe('ProductFan', () => {
  it('brings the picked pack forward and shows its details', () => {
    render(
      <ProductFan
        label="Range"
        items={[
          { id: 'a', name: 'Moringa', image: 'm.svg', price: 'KES 650' },
          { id: 'b', name: 'Baobab', image: 'b.svg', description: 'Vitamin C' },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Baobab' }))
    expect(screen.getByRole('button', { name: 'Baobab' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Vitamin C')).toBeTruthy()
  })
})

describe('SpecCallouts', () => {
  it('lists every feature for screen readers and phones', () => {
    render(<SpecCallouts image="c.svg" alt="Can" callouts={[{ x: 40, y: 30, side: 'left', title: 'Zero sugar' }, { x: 60, y: 60, side: 'right', title: '12 calories' }]} />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['1Zero sugar', '212 calories'])
  })
})
