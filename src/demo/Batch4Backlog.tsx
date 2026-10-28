import { GooeyActions, GravityTags, PixelReveal, SoundProvider, SoundToggle, TextOnPath, useUiSound, whatsappHref, type SoundName } from '../kit'
import { SectionHeader } from './layout'
import { numberOf } from './sections'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

function SoundPad() {
  const { play, enabled } = useUiSound()
  const sounds: SoundName[] = ['click', 'tick', 'pop', 'whoosh', 'success', 'error']
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SoundToggle />
      {sounds.map((s) => (
        <button key={s} type="button" onClick={() => play(s)} className="rounded-full bg-white/10 px-4 py-2 text-sm capitalize hover:bg-white/20 disabled:opacity-40" disabled={!enabled}>
          {s}
        </button>
      ))}
    </div>
  )
}

function SoundyGravity() {
  const { play } = useUiSound()
  return (
    <div onPointerDown={() => play('tick')}>
      <GravityTags
        label="Services at Glow Salon"
        className="text-white"
        tags={[
          { label: 'Knotless braids', color: '#db2777' },
          { label: 'Gel nails', color: '#9333ea' },
          { label: 'Silk press', color: '#0891b2' },
          { label: 'Fades', color: '#16a34a' },
          { label: 'Facials', color: '#ea580c' },
          { label: 'Locs retwist', color: '#ca8a04' },
          { label: 'Lash extensions', color: '#e11d48' },
          { label: 'Pedicure', color: '#2563eb' },
          { label: 'Bridal packages', color: '#7c3aed' },
          { label: 'M-Pesa accepted', color: '#15803d' },
          { label: 'Walk-ins welcome', color: '#0f766e' },
          { label: 'Kids cuts', color: '#c2410c' },
        ]}
      />
    </div>
  )
}

function SoundyGooey() {
  const { play } = useUiSound()
  return (
    <div className="relative flex h-80 items-end justify-center rounded-3xl bg-white/[0.03] pb-8" onClick={() => play('pop')}>
      <GooeyActions
        label="Contact options"
        color="#16a34a"
        actions={[
          { label: 'WhatsApp us', href: whatsappHref('0712 345 678', 'Hi!'), icon: icon('M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12z') },
          { label: 'Call us', href: 'tel:+254712345678', color: '#2563eb', icon: icon('M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z') },
          { label: 'Pay with M-Pesa', href: '#sticky-cta', color: '#ca8a04', icon: icon('M2 7h20v10H2zM6 12h.01M18 12h.01M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z') },
        ]}
      />
    </div>
  )
}

export function Batch4Backlog() {
  return (
    <SoundProvider>
      <section id="text-on-path">
        <SectionHeader id="text-on-path" name="<TextOnPath>">
          Text that follows a curve: a scrolling ribbon between sections, an arc over a logo, or a circular stamp.
        </SectionHeader>
        <div className="space-y-16 overflow-hidden pb-24">
          <TextOnPath text="Fresh daily · Baked in Nairobi" path="wave" motion="loop" stroke="#f59e0b" className="w-full text-black" textClassName="fill-black text-[40px] font-black uppercase" />
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 md:grid-cols-2 md:px-8">
            <TextOnPath text="Tamu Bakery · Since 1987" path="arc" className="w-full text-amber-300" />
            <TextOnPath text="Scroll and I move along the smile" path="smile" motion="scroll" className="w-full text-emerald-300" textClassName="fill-current text-[36px] font-bold" />
          </div>
        </div>
      </section>

      <section id="gooey-actions">
        <SectionHeader id="gooey-actions" name="<GooeyActions>">
          Tap the green button: it melts out into WhatsApp, Call and M-Pesa bubbles like liquid. Press Escape to close.
          (Turn sound on in section {numberOf('ui-sound')} to hear the pop.)
        </SectionHeader>
        <div className="mx-auto max-w-md px-4 pb-24">
          <SoundyGooey />
        </div>
      </section>

      <section id="pixel-reveal">
        <SectionHeader id="pixel-reveal" name="<PixelReveal>">
          Images start as chunky pixels and sharpen into place. The left one reveals on scroll, the right one on hover.
        </SectionHeader>
        <div className="mx-auto grid max-w-5xl gap-6 px-4 pb-24 md:grid-cols-2 md:px-8">
          <PixelReveal src="/demo/product-poster.svg" alt="Kahawa cold brew can" className="rounded-2xl" />
          <PixelReveal src="/demo/caramel-poster.svg" alt="Caramel pour" trigger="hover" className="rounded-2xl" />
        </div>
      </section>

      <section id="gravity-tags">
        <SectionHeader id="gravity-tags" name="<GravityTags>">
          The tags drop in and pile up. Grab one and throw it, or press "Shake them up".
        </SectionHeader>
        <div className="mx-auto max-w-4xl px-4 pb-24 md:px-8">
          <div className="rounded-3xl bg-white/[0.03] p-2">
            <SoundyGravity />
          </div>
        </div>
      </section>

      <section id="ui-sound">
        <SectionHeader id="ui-sound" name="<SoundProvider> + useUiSound()">
          Optional interface sounds, synthesized in the browser with nothing to download. They're <strong>off by
          default</strong>: switch them on and try each sound, then go back to the gooey button and the tags above.
          Your choice is remembered on this device.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <SoundPad />
        </div>
      </section>
    </SoundProvider>
  )
}
