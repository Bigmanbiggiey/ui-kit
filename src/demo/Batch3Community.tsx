import { useState } from 'react'
import {
  AnimatedBeam,
  BentoGrid,
  CursorReveal,
  CustomCursor,
  Dock,
  ExpandGallery,
  GlowCard,
  HorizontalGallery,
  ImageTrail,
  LiveActivityFeed,
  LogoMarquee,
  MagneticButton,
  NumberTicker,
  OrbitingIcons,
  ScrollVelocityText,
  StackingCards,
  StickyFooterReveal,
  TextScramble,
  TiltCard,
  WordRotate,
} from '../kit'
import { SectionHeader } from './layout'

/** Letter-mark badge standing in for a partner logo (real logos are trademarks). */
function Mark({ text, bg, fg = '#fff' }: { text: string; bg: string; fg?: string }) {
  return (
    <span className="grid size-full place-items-center rounded-full text-[11px] font-black" style={{ background: bg, color: fg }}>
      {text}
    </span>
  )
}

const BRANDS = ['Pwani Cargo', 'Mama Joy’s', 'Kijani Homes', 'Tausi Motors', 'Glow Salon', 'Samli Shamba', 'Jambo Burgers', 'Safari Air']
const PHOTOS = ['/demo/room/marble.svg', '/demo/room/walnut.svg', '/demo/after.svg', '/demo/product-poster.svg', '/demo/room/sage.svg', '/demo/caramel-poster.svg', '/demo/room/terracotta.svg', '/demo/long-site.svg']

export function Batch3Community() {
  const [dockHit, setDockHit] = useState<string>()

  return (
    <>
      <section id="logo-marquee">
        <SectionHeader id="logo-marquee" name="<LogoMarquee>">
          An endless client strip that pauses on hover and has its own pause button. With reduced motion it becomes a
          wrapped row.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <LogoMarquee
            label="Clients we've worked with"
            items={BRANDS.map((b) => (
              <span key={b} className="text-2xl font-bold whitespace-nowrap text-white/60">
                {b}
              </span>
            ))}
          />
        </div>
      </section>

      <section id="bento-grid">
        <SectionHeader id="bento-grid" name="<BentoGrid>">
          Mixed-size feature tiles, each with a spotlight that follows the pointer.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <BentoGrid
            items={[
              { id: 'pay', title: 'M-Pesa checkout', description: 'STK push on every order, reconciled automatically.', span: 'big', visual: <p className="text-6xl font-black text-emerald-400">KES</p> },
              { id: 'wa', title: 'WhatsApp orders', description: 'Customers order in the app they already use.' },
              { id: 'sms', title: 'SMS receipts', description: 'Works on every phone.' },
              { id: 'fast', title: 'Fast on 3G', description: 'Under 2.5 s first paint on a mid-range Android.', span: 'wide' },
            ]}
          />
        </div>
      </section>

      <section id="glow-card">
        <SectionHeader id="glow-card" name="<GlowCard>">
          Pointer spotlight, plus an optional light that runs around the border. Here it's used for pricing.
        </SectionHeader>
        <div className="mx-auto grid max-w-5xl gap-6 px-4 pb-24 md:grid-cols-3 md:px-8">
          {[
            ['Starter', 'KES 35,000', false],
            ['Business', 'KES 85,000', true],
            ['Signature', 'KES 180,000', false],
          ].map(([name, price, featured]) => (
            <GlowCard key={String(name)} beam={Boolean(featured)} color={featured ? '#a78bfa' : '#34d399'}>
              <p className="text-sm text-white/60">{name}</p>
              <p className="mt-2 text-3xl font-bold">{price}</p>
              <p className="mt-4 text-sm text-white/70">{featured ? 'Most popular: one signature moment + M-Pesa.' : 'Fast, clean and mobile-first.'}</p>
            </GlowCard>
          ))}
        </div>
      </section>

      <section id="animated-beam">
        <SectionHeader id="animated-beam" name="<AnimatedBeam>">
          A "how it connects" diagram with light pulses travelling between systems.
        </SectionHeader>
        <div className="mx-auto max-w-4xl px-4 pb-24 md:px-8">
          <AnimatedBeam
            inputs={[
              { id: 'web', label: 'Website', icon: <Mark text="WEB" bg="#2563eb" /> },
              { id: 'wa', label: 'WhatsApp', icon: <Mark text="WA" bg="#16a34a" /> },
              { id: 'pos', label: 'Shop till', icon: <Mark text="POS" bg="#9333ea" /> },
            ]}
            hub={{ id: 'hub', label: 'Your store', icon: <Mark text="HQ" bg="#f8fafc" fg="#0f172a" /> }}
            outputs={[
              { id: 'mpesa', label: 'M-Pesa', icon: <Mark text="M" bg="#22c55e" /> },
              { id: 'sms', label: 'SMS', icon: <Mark text="SMS" bg="#f59e0b" /> },
              { id: 'books', label: 'Accounts', icon: <Mark text="KRA" bg="#dc2626" /> },
            ]}
          />
        </div>
      </section>

      <section id="orbiting-icons">
        <SectionHeader id="orbiting-icons" name="<OrbitingIcons>">
          Integration logos circling the product on two rings, staying upright as they turn.
        </SectionHeader>
        <div className="px-4 pb-24">
          <OrbitingIcons
            label="Works with M-Pesa, WhatsApp, SMS, Google Sheets, email and KRA eTIMS"
            center={<span className="text-lg font-black">HQ</span>}
            orbits={[
              { radius: 90, duration: 18, icons: [{ id: 'm', label: 'M-Pesa', node: <Mark text="M" bg="#22c55e" /> }, { id: 'wa', label: 'WhatsApp', node: <Mark text="WA" bg="#16a34a" /> }, { id: 'sms', label: 'SMS', node: <Mark text="SMS" bg="#f59e0b" /> }] },
              { radius: 160, duration: -30, icons: [{ id: 'gs', label: 'Google Sheets', node: <Mark text="GS" bg="#15803d" /> }, { id: 'em', label: 'Email', node: <Mark text="@" bg="#2563eb" /> }, { id: 'kra', label: 'KRA eTIMS', node: <Mark text="KRA" bg="#dc2626" /> }, { id: 'ig', label: 'Instagram', node: <Mark text="IG" bg="#db2777" /> }] },
            ]}
          />
        </div>
      </section>

      <section id="number-ticker">
        <SectionHeader id="number-ticker" name="<NumberTicker>">
          Stats that count up as they scroll into view. Screen readers get the final number straight away.
        </SectionHeader>
        <dl className="mx-auto grid max-w-5xl gap-8 px-4 pb-24 text-center sm:grid-cols-3 md:px-8">
          <div>
            <dd className="text-5xl font-black text-emerald-400"><NumberTicker value={1200} suffix="+" /></dd>
            <dt className="mt-2 text-white/60">Happy customers</dt>
          </div>
          <div>
            <dd className="text-5xl font-black text-emerald-400"><NumberTicker value={4.9} decimals={1} suffix="★" /></dd>
            <dt className="mt-2 text-white/60">Average rating</dt>
          </div>
          <div>
            <dd className="text-5xl font-black text-emerald-400"><NumberTicker value={2.4} decimals={1} prefix="KES " suffix="M" /></dd>
            <dt className="mt-2 text-white/60">Paid via M-Pesa this month</dt>
          </div>
        </dl>
      </section>

      <section id="text-scramble">
        <SectionHeader id="text-scramble" name="<TextScramble>">
          Text decodes out of random characters when it appears. Hover it to replay.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <TextScramble as="h3" text="SYSTEMS ONLINE · NAIROBI" className="text-3xl font-bold text-lime-300 md:text-5xl" />
        </div>
      </section>

      <section id="word-rotate">
        <SectionHeader id="word-rotate" name="<WordRotate>">
          One word in the headline rolls through your client's audiences.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <h3 className="text-4xl font-black md:text-6xl">
            Websites for <WordRotate words={['salons', 'restaurants', 'clinics', 'schools', 'cargo']} className="text-emerald-400" />
          </h3>
        </div>
      </section>

      <section id="scroll-velocity-text">
        <SectionHeader id="scroll-velocity-text" name="<ScrollVelocityText>">
          Giant rows drift sideways, then speed up or reverse as you scroll faster or back up.
        </SectionHeader>
        <ScrollVelocityText rows={['Design that sells', 'Built in Nairobi']} className="pb-24 text-6xl font-black tracking-tight uppercase md:text-8xl" />
      </section>

      <section id="magnetic-button">
        <SectionHeader id="magnetic-button" name="<MagneticButton>">
          Move your mouse near the buttons: they lean toward it and spring back.
        </SectionHeader>
        <div className="flex flex-wrap justify-center gap-6 px-4 pb-24">
          <MagneticButton href="#sticky-cta" className="rounded-full bg-emerald-400 px-8 py-4 font-semibold text-black">
            Start a project
          </MagneticButton>
          <MagneticButton href="#sticky-cta" strength={0.5} className="grid size-28 place-items-center rounded-full border border-white/30 text-sm">
            Say jambo
          </MagneticButton>
        </div>
      </section>

      <section id="custom-cursor">
        <SectionHeader id="custom-cursor" name="<CustomCursor>">
          Inside this panel a soft follower dot trails the mouse and grows into "View" or "Play" over marked items. The
          real cursor stays visible.
        </SectionHeader>
        <CustomCursor color="#a3e635" className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <div className="grid gap-4 rounded-3xl bg-white/[0.03] p-8 md:grid-cols-3">
            {['View', 'Play', 'Drag'].map((label, i) => (
              <div key={label} data-cursor={label} className="grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl">
                <img src={PHOTOS[i]} alt={`Project ${i + 1}`} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </CustomCursor>
      </section>

      <section id="cursor-reveal">
        <SectionHeader id="cursor-reveal" name="<CursorReveal>">
          Move the mouse over the hero and a blob uncovers a second image underneath. This is the effect from the
          Lando Norris site (Awwwards Site of the Year 2025).
        </SectionHeader>
        <CursorReveal
          base={{ src: '/demo/before.svg', alt: 'The old Mama Joy’s website' }}
          reveal={{ src: '/demo/after.svg', alt: 'The redesigned Mama Joy’s website' }}
          radius={170}
          className="aspect-video max-h-[80svh] w-full"
        >
          <p className="absolute bottom-6 left-6 rounded-full bg-black/70 px-4 py-2 text-sm">Hover to see the redesign</p>
        </CursorReveal>
      </section>

      <section id="image-trail">
        <SectionHeader id="image-trail" name="<ImageTrail>">
          Sweep the mouse across the panel and photos spill out along your path.
        </SectionHeader>
        <ImageTrail images={PHOTOS} className="mx-auto grid h-[70svh] max-w-6xl place-items-center rounded-3xl bg-[#111]">
          <p className="pointer-events-none text-center font-serif text-5xl md:text-8xl">
            Our work,
            <br />
            <em>everywhere.</em>
          </p>
        </ImageTrail>
      </section>

      <section id="tilt-card">
        <SectionHeader id="tilt-card" name="<TiltCard>">
          A membership card that tilts toward the pointer with a holographic glare.
        </SectionHeader>
        <div className="grid place-items-center px-4 pb-24">
          <TiltCard className="w-full max-w-sm">
            <div className="aspect-[1.6] bg-gradient-to-br from-emerald-500 via-teal-600 to-sky-800 p-6 text-white">
              <p className="text-sm tracking-[0.3em] uppercase opacity-80">Glow Salon</p>
              <p className="mt-10 text-2xl font-bold">Gold member</p>
              <p className="mt-1 font-mono opacity-80">0712 ••• 678 · since 2024</p>
            </div>
          </TiltCard>
        </div>
      </section>

      <section id="dock">
        <SectionHeader id="dock" name="<Dock>">
          A macOS-style dock: icons swell as the mouse passes over them. {dockHit && <span className="text-emerald-400">Clicked: {dockHit}</span>}
        </SectionHeader>
        <div className="px-4 pb-24">
          <Dock
            label="Quick links"
            items={[
              ['Home', '⌂'],
              ['Menu', '☰'],
              ['Book', '✎'],
              ['Pay', '₭'],
              ['Call', '☎'],
              ['Map', '⌖'],
            ].map(([label, glyph]) => ({ id: label, label, icon: <span className="text-2xl text-white">{glyph}</span>, onClick: () => setDockHit(label) }))}
          />
        </div>
      </section>

      <section id="live-activity-feed">
        <SectionHeader id="live-activity-feed" name="<LiveActivityFeed>">
          New activity slides in on top. Use it for real recent orders or bookings only; never fake social proof on a
          live site. The demo data below is invented.
        </SectionHeader>
        <div className="mx-auto max-w-md px-4 pb-24">
          <LiveActivityFeed
            label="Recent bookings (demo data)"
            items={[
              { id: '1', icon: '💇🏾‍♀️', title: 'Wanjiru booked knotless braids', detail: 'Saturday 10:00 · KES 4,500', time: 'just now' },
              { id: '2', icon: '💅🏾', title: 'Achieng booked gel nails', detail: 'Today 15:30 · KES 1,800', time: '1 min ago' },
              { id: '3', icon: '✂️', title: 'Otieno booked a fade', detail: 'Today 17:00 · KES 600', time: '3 min ago' },
              { id: '4', icon: '🧖🏾‍♀️', title: 'Halima booked a facial', detail: 'Friday 12:00 · KES 3,200', time: '5 min ago' },
              { id: '5', icon: '💆🏾‍♂️', title: 'Kamau booked a massage', detail: 'Sunday 11:00 · KES 2,500', time: '8 min ago' },
            ]}
          />
        </div>
      </section>

      <section id="stacking-cards">
        <SectionHeader id="stacking-cards" name="<StackingCards>">
          Service cards pile on top of each other as you scroll, using only <code>position: sticky</code>.
        </SectionHeader>
        <div className="mx-auto max-w-4xl px-4 pb-24 md:px-8">
          <StackingCards
            cards={[
              ['01', 'Brand & strategy', 'Name, logo, voice, and the one signature moment your site will be known for.', '#14532d'],
              ['02', 'Design', 'Figma prototypes tested on real phones before a line of code.', '#1e3a8a'],
              ['03', 'Build', 'React + Django, M-Pesa, WhatsApp, fast on 3G.', '#7c2d12'],
              ['04', 'Grow', 'SEO, analytics and monthly improvements.', '#581c87'],
            ].map(([n, title, text, color]) => ({
              id: n,
              color,
              content: (
                <div>
                  <p className="font-mono text-white/60">{n}</p>
                  <p className="mt-4 text-4xl font-black md:text-6xl">{title}</p>
                  <p className="mt-4 max-w-lg text-lg text-white/80">{text}</p>
                </div>
              ),
            }))}
          />
        </div>
      </section>

      <section id="horizontal-gallery">
        <SectionHeader id="horizontal-gallery" name="<HorizontalGallery>">
          Keep scrolling down: the row of case studies slides sideways while the section stays pinned.
        </SectionHeader>
        <HorizontalGallery
          label="Case studies"
          panels={PHOTOS.slice(0, 6).map((src, i) => ({
            id: String(i),
            content: (
              <figure className="overflow-hidden rounded-3xl bg-white/5">
                <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                <figcaption className="p-5 text-xl font-semibold">{BRANDS[i]}</figcaption>
              </figure>
            ),
          }))}
        />
      </section>

      <section id="expand-gallery">
        <SectionHeader id="expand-gallery" name="<ExpandGallery>">
          Click a thumbnail: it morphs into a full-screen view using the browser's View Transitions API. Press Escape or
          Close to morph back.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <ExpandGallery
            label="Interior projects"
            items={PHOTOS.slice(0, 8).map((src, i) => ({ id: String(i), src, alt: `${BRANDS[i]} project`, title: BRANDS[i], description: 'Strategy, design and build. Launched 2026.' }))}
          />
        </div>
      </section>

      <section id="sticky-footer-reveal">
        <SectionHeader id="sticky-footer-reveal" name="<StickyFooterReveal>">
          At the end of the panel below, the content lifts away to uncover a footer underneath.
        </SectionHeader>
        <div className="pb-24">
          <StickyFooterReveal
            footer={
              <div className="bg-emerald-400 px-6 py-16 text-black md:px-12">
                <p className="text-5xl font-black tracking-tight md:text-8xl">Let's talk.</p>
                <p className="mt-4">hello@example.co.ke · Westlands, Nairobi</p>
              </div>
            }
          >
            <div className="grid min-h-[60svh] place-items-center bg-neutral-900 p-10 text-center">
              <p className="max-w-xl text-2xl text-white/70">Page content… keep scrolling to lift it away.</p>
            </div>
          </StickyFooterReveal>
        </div>
      </section>
    </>
  )
}
