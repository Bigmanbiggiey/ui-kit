import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ExploreCanvas } from './ExploreCanvas/ExploreCanvas'
import { centreOn, clampPan } from './ExploreCanvas/pan'
import { ImageTube } from './ImageTube/ImageTube'
import { bodyWidth, createFish, SEGMENTS, swim } from './KoiPond/fish'
import { KoiPond } from './KoiPond/KoiPond'
import { LiquidBackground } from './LiquidBackground/LiquidBackground'
import { motionCentroid, toGrey } from './MotionOrb/motion'
import { MotionOrb } from './MotionOrb/MotionOrb'
import { NotesPyramid } from './NotesPyramid/NotesPyramid'
import { PlanetHero } from './PlanetHero/PlanetHero'
import { proximity, variationAt } from './ProximityText/proximity'
import { ProximityText } from './ProximityText/ProximityText'
import { ScanReveal } from './ScanReveal/ScanReveal'
import { ShaderReveal } from './ShaderReveal/ShaderReveal'

describe('explore canvas maths', () => {
  const view = { w: 800, h: 600 }
  const world = { w: 2400, h: 1600 }

  it('never lets the board be dragged past its edges', () => {
    expect(clampPan(100, 50, view, world)).toEqual({ x: 0, y: 0 })
    expect(clampPan(-5000, -5000, view, world)).toEqual({ x: -1600, y: -1000 })
  })

  it('centres a world point in the viewport', () => {
    expect(centreOn(1200, 800, view, world)).toEqual({ x: -800, y: -500 })
    expect(centreOn(0, 0, view, world)).toEqual({ x: 0, y: 0 }) // clamped at the corner
  })
})

describe('<ExploreCanvas>', () => {
  it('is a labelled region whose cards are reachable by keyboard', () => {
    render(<ExploreCanvas label="Projects" items={[{ id: 'a', x: 100, y: 100, content: <a href="#a">Marble suite</a> }]} />)
    expect(screen.getByRole('region', { name: /Projects/ })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Marble suite' })).toBeTruthy()
  })

  it('offers a full-screen explorer on touch screens', () => {
    // The test environment reports no fine pointer, like a phone.
    render(<ExploreCanvas label="Projects" items={[]} />)
    expect(screen.getByRole('button', { name: 'Explore the map' })).toBeTruthy()
  })
})

describe('proximity text', () => {
  it('falls off smoothly to zero at the radius', () => {
    expect(proximity(0, 100)).toBe(1)
    expect(proximity(50, 100)).toBe(0.5)
    expect(proximity(100, 100)).toBe(0)
    expect(proximity(150, 100)).toBe(0)
  })

  it('interpolates every axis', () => {
    expect(variationAt({ wght: 300, wdth: 100 }, { wght: 900, wdth: 150 }, 0.5)).toBe("'wght' 600, 'wdth' 125")
  })

  it('reads the sentence once to screen readers', () => {
    render(<ProximityText text="Type that leans in" />)
    expect(screen.getByText('Type that leans in').className).toContain('sr-only')
  })
})

describe('motion detection', () => {
  it('finds the centre of the pixels that changed', () => {
    const w = 10
    const h = 10
    const prev = new Uint8ClampedArray(w * h)
    const next = new Uint8ClampedArray(w * h)
    for (let y = 6; y < 10; y++) for (let x = 6; x < 10; x++) next[y * w + x] = 255
    const hit = motionCentroid(prev, next, w, h, 32, 4)
    expect(hit?.x).toBeCloseTo(7.5 / 9)
    expect(hit?.y).toBeCloseTo(7.5 / 9)
  })

  it('ignores tiny changes', () => {
    const a = new Uint8ClampedArray(100)
    const b = new Uint8ClampedArray(100)
    b[5] = 255
    expect(motionCentroid(a, b, 10, 10)).toBeNull()
  })

  it('converts RGBA to luminance', () => {
    const out = toGrey(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), new Uint8ClampedArray(2))
    expect(out[0]).toBeGreaterThan(250)
    expect(out[1]).toBe(0)
  })
})

describe('koi', () => {
  it('is fattest behind the head and thin at the tail', () => {
    expect(bodyWidth(3, 20)).toBeGreaterThan(bodyWidth(SEGMENTS - 1, 20))
  })

  it('swims toward its target and keeps its body length', () => {
    const f = createFish(0, 0, 20, '#f97316', 1)
    for (let i = 0; i < 200; i++) swim(f, { x: 0, y: 400 }, 1 / 60, true)
    expect(f.spine[0].y).toBeGreaterThan(100)
    const d = Math.hypot(f.spine[1].x - f.spine[0].x, f.spine[1].y - f.spine[0].y)
    expect(d).toBeCloseTo(20 * 0.32)
  })

  it('labels the pond', () => {
    render(<KoiPond label="Koi in a pond" />)
    expect(screen.getByRole('img', { name: 'Koi in a pond' })).toBeTruthy()
  })
})

describe('<NotesPyramid>', () => {
  it('shows the notes of the tier you pick', () => {
    render(
      <NotesPyramid
        label="Notes"
        tiers={[
          { id: 'top', label: 'Top', notes: ['Bergamot'], color: '#fcd34d', hours: 1 },
          { id: 'base', label: 'Base', notes: ['Vanilla'], color: '#b45309', hours: 8, lasts: '8 hours' },
        ]}
      />,
    )
    expect(screen.getByText('Bergamot')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Base' }))
    expect(screen.getByRole('button', { name: 'Base' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Vanilla')).toBeTruthy()
    expect(screen.getByText('8 hours')).toBeTruthy()
  })
})

describe('<PlanetHero> (low tier: no three.js)', () => {
  it('shows the fallback and lets you pick a place from the list', () => {
    const onSelect = vi.fn()
    render(
      <PlanetHero
        label="Farms"
        onSelect={onSelect}
        fallback={<img alt="Planet" src="/planet.svg" />}
        markers={[{ id: 'nyeri', label: 'Nyeri', lat: -0.4, lng: 36.9, detail: 'AA grade' }]}
      />,
    )
    expect(screen.getByAltText('Planet')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Nyeri' }))
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'nyeri' }))
    expect(screen.getByText('AA grade')).toBeTruthy()
  })
})

describe('low-tier fallbacks', () => {
  it('ImageTube becomes a plain grid', () => {
    render(<ImageTube images={[{ src: '/a.svg', alt: 'Kitchen' }, { src: '/b.svg' }]} />)
    expect(screen.getByAltText('Kitchen')).toBeTruthy()
  })

  it('ShaderReveal names the visible image and swaps on hover', () => {
    render(<ShaderReveal from={{ src: '/a.svg', alt: 'Before' }} to={{ src: '/b.svg', alt: 'After' }} />)
    const img = screen.getByRole('img', { name: 'Before' })
    fireEvent.pointerEnter(img)
    expect(screen.getByRole('img', { name: 'After' })).toBeTruthy()
  })

  it('LiquidBackground still renders its content', () => {
    render(
      <LiquidBackground>
        <p>After dark</p>
      </LiquidBackground>,
    )
    expect(screen.getByText('After dark')).toBeTruthy()
  })

  it('MotionOrb never offers the camera on low tier', () => {
    render(
      <MotionOrb>
        <p>Wave hello</p>
      </MotionOrb>,
    )
    expect(screen.getByText('Wave hello')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('ScanReveal waits off screen and keeps the image alt', () => {
    render(<ScanReveal image={{ src: '/plant.svg', alt: 'Monstera' }} result={<p>Overwatered</p>} />)
    expect(screen.getByAltText('Monstera')).toBeTruthy()
    expect(screen.queryByText('Overwatered')).toBeNull()
  })
})
