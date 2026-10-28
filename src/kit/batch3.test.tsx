import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AnimatedBeam } from './AnimatedBeam/AnimatedBeam'
import { BentoGrid } from './BentoGrid/BentoGrid'
import { Dock } from './Dock/Dock'
import { ExpandGallery } from './ExpandGallery/ExpandGallery'
import { LiveActivityFeed } from './LiveActivityFeed/LiveActivityFeed'
import { LogoMarquee } from './LogoMarquee/LogoMarquee'
import { NumberTicker } from './NumberTicker/NumberTicker'
import { OrbitingIcons } from './OrbitingIcons/OrbitingIcons'
import { TextScramble } from './TextScramble/TextScramble'
import { WordRotate } from './WordRotate/WordRotate'

describe('NumberTicker', () => {
  it('gives screen readers the final formatted value immediately', () => {
    render(<NumberTicker value={2400000} prefix="KES " />)
    expect(screen.getByText('KES 2,400,000')).toBeTruthy()
  })
})

describe('TextScramble', () => {
  it('keeps the real text as the accessible name', () => {
    render(<TextScramble as="h2" text="SYSTEMS ONLINE" />)
    expect(screen.getByRole('heading', { name: 'SYSTEMS ONLINE' })).toBeTruthy()
  })
})

describe('WordRotate', () => {
  it('reads the whole list once and cycles visually', () => {
    vi.useFakeTimers()
    const { container } = render(<WordRotate words={['salons', 'clinics']} interval={1} />)
    expect(screen.getByText('salons, clinics').className).toContain('sr-only')
    const current = () => [...container.querySelectorAll('[aria-hidden]')].find((el) => el.className.includes('opacity-100'))?.textContent
    expect(current()).toBe('salons')
    act(() => vi.advanceTimersByTime(1000))
    expect(current()).toBe('clinics')
    vi.useRealTimers()
  })
})

describe('LogoMarquee', () => {
  it('has a pause control and labels only one copy of the list', () => {
    render(<LogoMarquee label="Clients" items={['A', 'B']} />)
    expect(screen.getAllByRole('list', { name: 'Clients' })).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Pause Clients' }))
    expect(screen.getByRole('button', { name: 'Play Clients' })).toBeTruthy()
  })
})

describe('LiveActivityFeed', () => {
  it('adds newest items on top and can be paused', () => {
    vi.useFakeTimers()
    render(<LiveActivityFeed label="Bookings" interval={1} items={[{ id: '1', title: 'First' }, { id: '2', title: 'Second' }]} />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['First'])
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Second', 'First'])
    fireEvent.click(screen.getByRole('button', { name: 'Pause live feed' }))
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    vi.useRealTimers()
  })
})

describe('Dock', () => {
  it('is a labelled nav of buttons', () => {
    const hit = vi.fn()
    render(<Dock label="Quick links" items={[{ id: 'pay', label: 'Pay', icon: '₭', onClick: hit }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Pay' }))
    expect(screen.getByRole('navigation', { name: 'Quick links' })).toBeTruthy()
    expect(hit).toHaveBeenCalledOnce()
  })
})

describe('ExpandGallery', () => {
  it('opens a labelled dialog, focuses its heading, and closes back to the thumbnail', async () => {
    render(<ExpandGallery label="Work" items={[{ id: 'a', src: 'a.png', alt: 'Kitchen', title: 'Kitchen' }]} />)
    const thumb = screen.getByRole('button', { name: 'Open Kitchen' })
    await act(async () => fireEvent.click(thumb))
    expect(screen.getByRole('dialog', { name: 'Kitchen' })).toBeTruthy()
    expect(document.activeElement?.textContent).toBe('Kitchen')
    await act(async () => fireEvent.keyDown(window, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(thumb)
  })
})

describe('AnimatedBeam & OrbitingIcons', () => {
  it('describe the integrations in one accessible label', () => {
    const icon = <span />
    render(<AnimatedBeam inputs={[{ id: 'w', label: 'Website', icon }]} hub={{ id: 'h', label: 'Store', icon }} outputs={[{ id: 'm', label: 'M-Pesa', icon }]} />)
    expect(screen.getByRole('img', { name: 'Website connect through Store to M-Pesa' })).toBeTruthy()
    render(<OrbitingIcons label="Works with M-Pesa" center="HQ" orbits={[{ radius: 50, icons: [{ id: 'm', label: 'M-Pesa', node: icon }] }]} />)
    expect(screen.getByRole('img', { name: 'Works with M-Pesa' })).toBeTruthy()
  })
})

describe('BentoGrid', () => {
  it('turns tiles with href into links', () => {
    render(<BentoGrid items={[{ id: 'a', title: 'Payments', href: '#pay' }, { id: 'b', title: 'SMS' }]} />)
    expect(screen.getByRole('link', { name: /payments/i }).getAttribute('href')).toBe('#pay')
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })
})
