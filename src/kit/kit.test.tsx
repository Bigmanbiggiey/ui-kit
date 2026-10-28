import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BeforeAfter } from './BeforeAfter/BeforeAfter'
import { classifyTier, type TierSignals } from './hooks/useDeviceTier'
import { measureProgress } from './hooks/useScrollProgress'
import { KineticHeadline } from './KineticHeadline/KineticHeadline'
import { equirect, focusRotation, latLngToVector3 } from './lib/geo'
import { normalizeKenyanPhone, whatsappHref } from './lib/whatsapp'
import { PlotMap } from './PlotMap/PlotMap'
import { centroid, countByStatus, gridPlots, parsePoints, type Plot } from './PlotMap/plots'
import { ProductConfigurator } from './ProductConfigurator/ProductConfigurator'
import { ProductRail } from './ProductRail/ProductRail'

const desktop: TierSignals = {
  reducedMotion: false,
  saveData: false,
  effectiveType: '4g',
  deviceMemory: 8,
  cores: 12,
  webgl: true,
  gpuRenderer: 'ANGLE (NVIDIA GeForce RTX 3060)',
}

describe('classifyTier', () => {
  it('rates a desktop with a dedicated GPU as high', () => {
    expect(classifyTier(desktop)).toBe('high')
  })

  it('rates an Intel integrated GPU as mid', () => {
    expect(classifyTier({ ...desktop, cores: 8, gpuRenderer: 'ANGLE (Intel(R) UHD Graphics 620)' })).toBe('mid')
  })

  it('rates a 4-core, 4 GB phone as mid', () => {
    expect(classifyTier({ ...desktop, cores: 4, deviceMemory: 4, gpuRenderer: undefined })).toBe('mid')
  })

  it.each<[string, Partial<TierSignals>]>([
    ['no WebGL', { webgl: false }],
    ['reduced motion', { reducedMotion: true }],
    ['data saver', { saveData: true }],
    ['2G connection', { effectiveType: '2g' }],
    ['2 GB RAM', { deviceMemory: 2 }],
    ['software rendering', { gpuRenderer: 'Google SwiftShader' }],
  ])('drops to low for %s', (_, change) => {
    expect(classifyTier({ ...desktop, ...change })).toBe('low')
  })

  it('honours a valid ?tier= override and ignores junk', () => {
    expect(classifyTier({ ...desktop, override: 'low' })).toBe('low')
    expect(classifyTier({ ...desktop, webgl: false, override: 'high' })).toBe('high')
    expect(classifyTier({ ...desktop, override: 'ultra' })).toBe('high')
  })

  it('treats unknown memory/cores (Safari, Firefox) as capable', () => {
    expect(classifyTier({ ...desktop, deviceMemory: undefined, cores: undefined })).toBe('high')
  })
})

describe('measureProgress', () => {
  it('sticky: 0 at the top, 1 when the section bottom meets the viewport bottom', () => {
    expect(measureProgress({ top: 0, height: 3000 }, 1000, 'sticky')).toBe(0)
    expect(measureProgress({ top: -1000, height: 3000 }, 1000, 'sticky')).toBe(0.5)
    expect(measureProgress({ top: -2000, height: 3000 }, 1000, 'sticky')).toBe(1)
    expect(measureProgress({ top: -5000, height: 3000 }, 1000, 'sticky')).toBe(1)
    expect(measureProgress({ top: 400, height: 3000 }, 1000, 'sticky')).toBe(0)
  })

  it('sticky: a section no taller than the viewport never divides by zero', () => {
    expect(measureProgress({ top: -10, height: 800 }, 1000, 'sticky')).toBe(0)
  })

  it('reveal: starts near the bottom of the viewport, ends with the bottom at 40%', () => {
    expect(measureProgress({ top: 900, height: 300 }, 1000, 'reveal')).toBe(0)
    expect(measureProgress({ top: 100, height: 300 }, 1000, 'reveal')).toBe(1)
    expect(measureProgress({ top: 500, height: 300 }, 1000, 'reveal')).toBe(0.5)
  })

  it('pass: measured from the middle of the viewport', () => {
    expect(measureProgress({ top: 500, height: 1000 }, 1000, 'pass')).toBe(0)
    expect(measureProgress({ top: 0, height: 1000 }, 1000, 'pass')).toBe(0.5)
    expect(measureProgress({ top: -500, height: 1000 }, 1000, 'pass')).toBe(1)
  })
})

describe('whatsapp helpers', () => {
  it.each([
    ['0712 345 678', '254712345678'],
    ['+254 712 345 678', '254712345678'],
    ['712345678', '254712345678'],
    ['0110-123-456', '254110123456'],
    ['+44 20 7946 0958', '442079460958'],
  ])('normalises %s', (input, expected) => {
    expect(normalizeKenyanPhone(input)).toBe(expected)
  })

  it('builds a click-to-chat link with an encoded message', () => {
    expect(whatsappHref('0712345678', 'Hi & hello')).toBe('https://wa.me/254712345678?text=Hi%20%26%20hello')
    expect(whatsappHref('0712345678')).toBe('https://wa.me/254712345678')
  })
})

describe('BeforeAfter', () => {
  it('is a labelled slider that moves the divider', () => {
    render(<BeforeAfter before={{ src: 'b.png', alt: 'Old site' }} after={{ src: 'a.png', alt: 'New site' }} initial={30} />)
    const slider = screen.getByLabelText(/drag to compare before and after/i)
    expect(slider).toHaveProperty('value', '30')

    fireEvent.change(slider, { target: { value: '75' } })
    const figure = slider.closest('figure')!
    expect(figure.style.getPropertyValue('--pos')).toBe('75%')
  })
})

describe('geo', () => {
  it('places lat/lng on the sphere with longitude -90 facing the camera', () => {
    const [x, y, z] = latLngToVector3(0, -90, 2)
    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(0)
    expect(z).toBeCloseTo(2)
    expect(latLngToVector3(90, 0, 1)[1]).toBeCloseTo(1)
  })

  it('focusRotation turns a city to face the camera', () => {
    const [rx, ry] = focusRotation(-1.29, 36.82)
    // Apply rotation Y then X to Nairobi's position: it should end up on +z.
    const [x, y, z] = latLngToVector3(-1.29, 36.82, 1)
    const x1 = x * Math.cos(ry) + z * Math.sin(ry)
    const z1 = -x * Math.sin(ry) + z * Math.cos(ry)
    const y2 = y * Math.cos(rx) - z1 * Math.sin(rx)
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx)
    expect(x1).toBeCloseTo(0)
    expect(y2).toBeCloseTo(0)
    expect(z2).toBeCloseTo(1)
  })

  it('equirect maps the corners of the world to the corners of the box', () => {
    expect(equirect(90, -180, 1000, 500)).toEqual([0, 0])
    expect(equirect(-90, 180, 1000, 500)).toEqual([1000, 500])
  })
})

describe('plot helpers', () => {
  it('parses points and finds a centroid', () => {
    expect(parsePoints('0,0 10,0 10,10 0,10')).toEqual([[0, 0], [10, 0], [10, 10], [0, 10]])
    expect(centroid('0,0 10,0 10,10 0,10')).toEqual([5, 5])
  })

  it('counts plots by status and lays out grids', () => {
    const grid = gridPlots(2, 3, { prefix: 'A' })
    expect(grid.map((p) => p.label)).toEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'A6'])
    const plots: Plot[] = grid.map((p, i) => ({ ...p, status: (['available', 'sold', 'reserved'] as const)[i % 3] }))
    expect(countByStatus(plots)).toEqual({ all: 6, available: 2, reserved: 2, sold: 2 })
  })
})

describe('PlotMap', () => {
  const plots: Plot[] = [
    { id: 'A1', label: 'A1', points: '0,0 10,0 10,10 0,10', status: 'available', price: 'KES 1M' },
    { id: 'A2', label: 'A2', points: '20,0 30,0 30,10 20,10', status: 'sold' },
  ]

  it('opens a plot with the keyboard and offers an enquiry link', () => {
    render(<PlotMap plots={plots} enquireHref={(p) => `https://wa.me/1?text=${p.label}`} />)
    const plot = screen.getByRole('button', { name: /plot a1, available/i })
    fireEvent.keyDown(plot, { key: 'Enter' })
    expect(plot.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('link', { name: /book a site visit/i }).getAttribute('href')).toBe('https://wa.me/1?text=A1')
  })

  it('filters by status, taking hidden plots out of the tab order', () => {
    render(<PlotMap plots={plots} />)
    fireEvent.click(screen.getByRole('button', { name: /^available/i }))
    expect(screen.getByRole('button', { name: /plot a2, sold/i }).getAttribute('tabindex')).toBe('-1')
  })
})

describe('ProductConfigurator', () => {
  it('switches variant through the radio group', () => {
    const seen: string[] = []
    render(
      <ProductConfigurator
        title="Finish"
        onChange={(v) => seen.push(v.id)}
        variants={[
          { id: 'oak', label: 'Oak', image: 'oak.png', alt: 'Oak table', swatch: '#c90' },
          { id: 'ash', label: 'Ash', image: 'ash.png', alt: 'Ash table', swatch: '#eee', price: 'KES 9,000' },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Ash' }))
    expect(seen).toEqual(['ash'])
    expect(screen.getByRole('img', { name: 'Ash table' })).toBeTruthy()
    expect(screen.getByText('KES 9,000')).toBeTruthy()
  })
})

describe('ProductRail', () => {
  it('announces and reports the picked item', () => {
    const picked: string[] = []
    render(
      <ProductRail
        label="Rail"
        onSelect={(i) => picked.push(i.id)}
        items={[
          { id: 'tee', name: 'Tee', image: 't.svg', price: 'KES 1,800' },
          { id: 'hoodie', name: 'Hoodie', image: 'h.svg' },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Tee, KES 1,800' }))
    expect(picked).toEqual(['tee'])
    expect(screen.getByRole('button', { name: 'Tee, KES 1,800' }).getAttribute('aria-pressed')).toBe('true')
  })
})

describe('KineticHeadline', () => {
  it('exposes the sentence once to assistive tech', () => {
    render(<KineticHeadline lines={['Every leg', 'of the journey']} />)
    expect(screen.getByRole('heading').textContent).toContain('Every leg of the journey')
    expect(screen.getByText('Every leg of the journey').className).toContain('sr-only')
  })
})
