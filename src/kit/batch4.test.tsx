import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { GooeyActions } from './GooeyActions/GooeyActions'
import { GravityTags } from './GravityTags/GravityTags'
import { separate, settled, step, type Body } from './GravityTags/physics'
import { PixelReveal } from './PixelReveal/PixelReveal'
import { TextOnPath } from './TextOnPath/TextOnPath'
import { useUiSound } from './UiSound/SoundContext'
import { SoundProvider, SoundToggle } from './UiSound/UiSound'

const body = (x: number, y: number, w = 100, h = 40): Body => ({ x, y, w, h, vx: 0, vy: 0, held: false })

describe('gravity physics', () => {
  it('drops a tag onto the floor and lets it settle', () => {
    const b = body(10, 0)
    for (let i = 0; i < 240; i++) step([b], 400, 300, 1 / 120)
    expect(b.y).toBeCloseTo(260, 0)
    expect(settled([b])).toBe(true)
  })

  it('stacks one tag on another instead of overlapping', () => {
    const a = body(10, 260)
    const b = body(20, 100)
    for (let i = 0; i < 400; i++) step([a, b], 400, 300, 1 / 120)
    expect(b.y + b.h).toBeLessThanOrEqual(a.y + 0.5)
  })

  it('never pushes a held tag', () => {
    const held = { ...body(0, 0), held: true }
    const other = body(90, 0)
    separate(held, other)
    expect(held.x).toBe(0)
    expect(other.x).toBe(100)
  })

  it('bounces thrown tags off the ceiling once they are inside the box', () => {
    const b = { ...body(10, 100), vy: -3000, entered: true }
    for (let i = 0; i < 10; i++) step([b], 400, 300, 1 / 60)
    expect(b.y).toBeGreaterThanOrEqual(0)
  })

  it('keeps tags inside the walls', () => {
    const b = { ...body(380, 0), vx: 5000 }
    step([b], 400, 300, 1 / 60)
    expect(b.x + b.w).toBeLessThanOrEqual(400)
  })
})

describe('GravityTags', () => {
  it('falls back to a plain list on low-tier devices (jsdom has no WebGL)', () => {
    render(<GravityTags label="Services" tags={[{ label: 'Braids' }, { label: 'Nails' }]} />)
    expect(screen.getByRole('list', { name: 'Services' }).textContent).toBe('BraidsNails')
    expect(screen.queryByRole('button', { name: /shake/i })).toBeNull()
  })
})

describe('GooeyActions', () => {
  it('discloses its actions and returns focus on Escape', () => {
    render(<GooeyActions label="Contact" actions={[{ label: 'Call', href: 'tel:1', icon: '☎' }]} />)
    const toggle = screen.getByRole('button', { name: 'Contact' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(screen.getByRole('link', { hidden: true, name: 'Call' }).closest('[inert]')).not.toBeNull()
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Call' }).closest('[inert]')).toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle)
  })
})

describe('TextOnPath', () => {
  it('exposes the phrase once and accepts a custom path', () => {
    const { container } = render(<TextOnPath text="Since 1987" path="M0 0 L100 0" />)
    expect(screen.getByRole('img', { name: 'Since 1987' })).toBeTruthy()
    expect(container.querySelector('path')?.getAttribute('d')).toBe('M0 0 L100 0')
  })
})

describe('PixelReveal', () => {
  it('always renders the real image with its alt text', () => {
    render(<PixelReveal src="a.png" alt="Can of cold brew" />)
    expect(screen.getByRole('img', { name: 'Can of cold brew' })).toBeTruthy()
  })
})

describe('SoundProvider', () => {
  beforeEach(() => localStorage.clear())

  function Probe() {
    const { enabled } = useUiSound()
    return <p>{enabled ? 'on' : 'off'}</p>
  }

  it('is off by default, toggles, and remembers the choice', () => {
    const { unmount } = render(
      <SoundProvider>
        <SoundToggle />
        <Probe />
      </SoundProvider>,
    )
    expect(screen.getByText('off')).toBeTruthy()
    act(() => fireEvent.click(screen.getByRole('button', { name: /sound off/i })))
    expect(screen.getByRole('button', { name: /sound on/i }).getAttribute('aria-pressed')).toBe('true')
    expect(localStorage.getItem('kit-ui-sound')).toBe('on')
    unmount()
    render(
      <SoundProvider>
        <Probe />
      </SoundProvider>,
    )
    expect(screen.getByText('on')).toBeTruthy()
  })
})
