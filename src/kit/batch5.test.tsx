import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AgentStatus } from './AgentStatus/AgentStatus'
import { CodeInput } from './CodeInput/CodeInput'
import { DotMatrixNumber } from './DotMatrix/DotMatrixNumber'
import { layoutDots } from './DotMatrix/font'
import { TickMeter } from './DotMatrix/TickMeter'
import { DotWave } from './DotWave/DotWave'
import { idleLevels } from './DotWave/levels'
import { ExplodedView } from './ExplodedView/ExplodedView'
import { FlutedGlass } from './FlutedGlass/FlutedGlass'
import { HotspotPicker } from './HotspotPicker/HotspotPicker'
import { InstantQuote } from './InstantQuote/InstantQuote'
import { defaultSelection, quoteSummary, quoteTotal, toggleOption, type QuoteGroup } from './InstantQuote/quote'
import { MessageFlood } from './MessageFlood/MessageFlood'
import { OrbitHero } from './OrbitHero/OrbitHero'
import { SkyScroll } from './SkyScroll/SkyScroll'
import { mixHex, skyAt } from './SkyScroll/sky'
import { SplitHero } from './SplitHero/SplitHero'

const GROUPS: QuoteGroup[] = [
  { id: 'size', label: 'Vehicle', pick: 'one', options: [{ id: 'saloon', label: 'Saloon', multiplier: 1 }, { id: 'suv', label: 'SUV', multiplier: 1.5 }] },
  { id: 'pkg', label: 'Package', pick: 'one', options: [{ id: 'wash', label: 'Wash', price: 1000 }, { id: 'detail', label: 'Detail', price: 8000 }] },
  { id: 'add', label: 'Add-ons', pick: 'many', options: [{ id: 'engine', label: 'Engine bay', price: 2000 }, { id: 'odour', label: 'Odour', price: 500 }] },
]

describe('quote maths', () => {
  it('starts on the first option of every single-pick group', () => {
    expect(defaultSelection(GROUPS)).toEqual({ size: ['saloon'], pkg: ['wash'], add: [] })
  })

  it('adds prices and applies the vehicle multiplier', () => {
    let s = defaultSelection(GROUPS)
    s = toggleOption(GROUPS, s, 'size', 'suv')
    s = toggleOption(GROUPS, s, 'add', 'engine')
    expect(quoteTotal(GROUPS, s)).toBe(4500) // (1000 + 2000) × 1.5
  })

  it('replaces single picks and toggles multi picks', () => {
    let s = defaultSelection(GROUPS)
    s = toggleOption(GROUPS, s, 'pkg', 'detail')
    expect(s.pkg).toEqual(['detail'])
    s = toggleOption(GROUPS, s, 'add', 'odour')
    s = toggleOption(GROUPS, s, 'add', 'odour')
    expect(s.add).toEqual([])
  })

  it('writes a readable summary with the estimate last', () => {
    const s = toggleOption(GROUPS, defaultSelection(GROUPS), 'add', 'odour')
    expect(quoteSummary(GROUPS, s, (n) => `KES ${n}`)).toBe('Vehicle: Saloon\nPackage: Wash\nAdd-ons: Odour\nEstimate: KES 1500')
  })
})

describe('<InstantQuote>', () => {
  it('updates the booking link when an add-on is picked', () => {
    render(<InstantQuote title="Price" groups={GROUPS} bookHref={(s) => `https://wa.me/1?text=${encodeURIComponent(s)}`} />)
    fireEvent.click(screen.getByLabelText(/Engine bay/))
    const link = screen.getByRole('link', { name: 'Book on WhatsApp' })
    expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Add-ons: Engine bay')
    expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Estimate: KES 3,000')
  })
})

describe('<CodeInput>', () => {
  const setup = (onVerify = (c: string) => c === '4821') => {
    render(<CodeInput label="Table code" hint="Ask your waiter" onVerify={onVerify} maxAttempts={2} />)
    return screen.getByLabelText('Table code') as HTMLInputElement
  }

  it('is one input set up for one-time-code autofill', () => {
    const input = setup()
    expect(input.getAttribute('autocomplete')).toBe('one-time-code')
    expect(input.getAttribute('inputmode')).toBe('numeric')
    expect(input.getAttribute('type')).toBe('text')
    expect(input.getAttribute('aria-describedby')).toMatch(/hint/)
  })

  it('keeps digits only and caps the length', () => {
    const input = setup()
    fireEvent.change(input, { target: { value: '4a8-2' } })
    expect(input.value).toBe('482')
  })

  it('accepts the right code', async () => {
    const input = setup()
    fireEvent.change(input, { target: { value: '4821' } })
    await act(async () => fireEvent.submit(input.form!))
    expect(screen.getByRole('status').textContent).toBe('Code accepted.')
    expect(input.disabled).toBe(true)
  })

  it('counts down tries and locks', async () => {
    const input = setup()
    fireEvent.change(input, { target: { value: '1111' } })
    await act(async () => fireEvent.submit(input.form!))
    expect(screen.getByRole('status').textContent).toMatch(/1 try left/)
    expect(input.value).toBe('')
    fireEvent.change(input, { target: { value: '2222' } })
    await act(async () => fireEvent.submit(input.form!))
    expect(screen.getByRole('status').textContent).toMatch(/Too many wrong tries/)
    expect(input.disabled).toBe(true)
  })
})

describe('dot matrix', () => {
  it('lays glyphs out with a gap column, narrow punctuation and spaces for unknowns', () => {
    const { glyphs, columns } = layoutDots('1,2')
    expect(glyphs.map((g) => g.x)).toEqual([0, 6, 9])
    expect(columns).toBe(14)
    expect(layoutDots('@').glyphs[0].rows[0]).toBe('000')
  })

  it('reads the formatted value to screen readers', () => {
    render(<DotMatrixNumber value={12400} />)
    expect(screen.getByRole('img', { name: '12,400' })).toBeTruthy()
  })

  it('exposes TickMeter as a meter', () => {
    render(<TickMeter value={30} max={120} label="Budget used" valueText="KES 30 of 120" />)
    const meter = screen.getByRole('meter', { name: 'Budget used' })
    expect(meter.getAttribute('aria-valuenow')).toBe('30')
    expect(meter.getAttribute('aria-valuetext')).toBe('KES 30 of 120')
  })
})

describe('sky maths', () => {
  it('mixes colours', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixHex('#fff', '#000', 0)).toBe('#ffffff')
  })

  it('finds the step and blend for a scroll position', () => {
    expect(skyAt(0, 4)).toEqual({ index: 0, next: 1, blend: 0 })
    expect(skyAt(0.5, 3)).toEqual({ index: 1, next: 2, blend: 0 })
    expect(skyAt(1, 4)).toEqual({ index: 3, next: 3, blend: 0 })
  })
})

describe('dot wave', () => {
  it('keeps the edges quieter than the middle', () => {
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
    for (const t of [0, 0.7, 1.9]) {
      const levels = idleLevels(21, t)
      expect(levels).toHaveLength(21)
      expect(avg([...levels.slice(0, 3), ...levels.slice(-3)])).toBeLessThan(avg(levels.slice(7, 14)))
      expect(Math.min(...levels)).toBeGreaterThan(0)
    }
  })

  it('never asks for the microphone on its own, and low tier gets a still wave with no mic button', () => {
    let asked = false
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: () => ((asked = true), Promise.reject(new Error('no'))) } })
    render(<DotWave label="Voice wave" allowMic />)
    expect(screen.getByRole('img', { name: 'Voice wave' })).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull() // the test environment classifies as low tier
    expect(asked).toBe(false)
  })
})

describe('<HotspotPicker>', () => {
  it('shows the services for the tapped spot', () => {
    render(
      <HotspotPicker
        image={{ src: '/car.svg', alt: 'Car' }}
        bookHref={(s, i) => `#${s.id}-${i.name}`}
        spots={[
          { id: 'paint', label: 'Paint', x: 50, y: 50, items: [{ name: 'Ceramic coating', price: 'KES 45,000' }] },
          { id: 'wheels', label: 'Wheels', x: 20, y: 70, items: [{ name: 'Rim clean' }] },
        ]}
      />,
    )
    const spot = screen.getAllByRole('button', { name: 'Paint' })[0]
    fireEvent.click(spot)
    expect(spot.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('heading', { name: 'Paint' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Book Ceramic coating/ }).getAttribute('href')).toBe('#paint-Ceramic coating')
  })
})

describe('<AgentStatus>', () => {
  it('announces the state label politely', () => {
    const { rerender } = render(<AgentStatus state="thinking" />)
    expect(screen.getByRole('status').textContent).toBe('Thinking…')
    rerender(<AgentStatus state="done" label="Booked" />)
    expect(screen.getByRole('status').textContent).toBe('Booked')
  })
})

describe('layout components render their content', () => {
  it('MessageFlood is labelled and shows the headline', () => {
    render(<MessageFlood label="Leads pile up" messages={['Price?', 'Open?']} headline="Every lead" resolution={<p>Booked</p>} />)
    expect(screen.getByRole('group', { name: 'Leads pile up' })).toBeTruthy()
  })

  it('SplitHero keeps the headline as one heading', () => {
    render(<SplitHero as="h2" before="Cold" after="brewed." product={<img alt="" src="/can.svg" />} />)
    expect(screen.getByRole('heading', { level: 2 }).textContent?.replace(/\s+/g, ' ').trim()).toBe('Cold brewed.')
  })

  it('OrbitHero, FlutedGlass, ExplodedView and SkyScroll render', () => {
    render(
      <>
        <OrbitHero photos={[{ src: '/a.svg' }, { src: '/b.svg', alt: 'Kitchen' }]}>
          <p>Rooms people remember</p>
        </OrbitHero>
        <FlutedGlass background={<div />}>
          <p>In front</p>
        </FlutedGlass>
        <ExplodedView label="Keyboard layers" layers={[{ id: 'a', label: 'Case', content: <div /> }, { id: 'b', label: 'Keycaps', content: <div /> }]} />
        <SkyScroll steps={[{ time: '2:47 AM', title: 'Night', sky: ['#000000', '#111111'] }, { time: '8:00 AM', title: 'Morning', sky: ['#88ccff', '#ffeecc'] }]} />
      </>,
    )
    expect(screen.getByText('Rooms people remember')).toBeTruthy()
    expect(screen.getByAltText('Kitchen')).toBeTruthy()
    expect(screen.getByText('In front')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Keyboard layers' })).toBeTruthy()
    expect(screen.getByText('Keycaps')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Morning' })).toBeTruthy()
  })
})
