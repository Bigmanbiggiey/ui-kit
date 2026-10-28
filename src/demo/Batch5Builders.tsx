import { useEffect, useState, type ReactNode } from 'react'
import {
  AgentStatus,
  CodeInput,
  DotMatrixNumber,
  DotWave,
  ExplodedView,
  FlutedGlass,
  HotspotPicker,
  InstantQuote,
  MessageFlood,
  OrbitHero,
  SkyScroll,
  SplitHero,
  TickMeter,
  whatsappHref,
  type AgentState,
  type QuoteGroup,
} from '../kit'
import { SectionHeader } from './layout'

const PHONE = '0712 345 678'

const ORBIT_PHOTOS = [
  '/demo/room/marble.svg',
  '/demo/rail/kitenge-shirt.svg',
  '/demo/product-poster.svg',
  '/demo/room/walnut.svg',
  '/demo/rail/sage-dress.svg',
  '/demo/caramel-poster.svg',
  '/demo/room/terracotta.svg',
  '/demo/rail/denim-jacket.svg',
  '/demo/room/sage.svg',
].map((src) => ({ src }))

const DETAIL_GROUPS: QuoteGroup[] = [
  {
    id: 'vehicle',
    label: 'Vehicle',
    pick: 'one',
    options: [
      { id: 'saloon', label: 'Saloon', multiplier: 1, note: 'Standard price' },
      { id: 'suv', label: 'SUV', multiplier: 1.25 },
      { id: 'van', label: 'Van / pick-up', multiplier: 1.5 },
    ],
  },
  {
    id: 'package',
    label: 'Package',
    pick: 'one',
    options: [
      { id: 'express', label: 'Express wash', price: 1500, note: '45 min' },
      { id: 'full', label: 'Full detail', price: 8500, note: 'Half day' },
      { id: 'ceramic', label: 'Ceramic coating', price: 45000, note: '2 days' },
    ],
  },
  {
    id: 'addons',
    label: 'Add-ons',
    pick: 'many',
    options: [
      { id: 'engine', label: 'Engine bay', price: 2000 },
      { id: 'headlights', label: 'Headlight restore', price: 3500 },
      { id: 'odour', label: 'Odour removal', price: 2500 },
    ],
  },
]

/** Simple SVG plates for the exploded keyboard. */
function Plate({ children, fill }: { children?: ReactNode; fill: string }) {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <rect x="4" y="40" width="192" height="120" rx="14" fill={fill} />
      {children}
    </svg>
  )
}

const grid = (render: (x: number, y: number, i: number) => ReactNode) =>
  Array.from({ length: 4 }, (_, r) => Array.from({ length: 12 }, (_, c) => render(16 + c * 14.5, 56 + r * 24, r * 12 + c)))

const KEYBOARD_LAYERS = [
  { id: 'case', label: 'Case', detail: 'Milled from one block of 6063 aluminium', content: <Plate fill="#9ca3af"><rect x="12" y="48" width="176" height="104" rx="9" fill="#6b7280" /></Plate> },
  {
    id: 'pcb',
    label: 'Circuit board',
    detail: 'Hot-swap sockets, USB-C, Bluetooth 5.3',
    content: (
      <Plate fill="#14532d">
        {grid((x, y, i) => <circle key={i} cx={x + 5} cy={y + 8} r="2" fill="#fbbf24" />)}
        <path d="M20 150 H180 M30 60 V150" stroke="#4ade80" strokeWidth="1.5" fill="none" />
      </Plate>
    ),
  },
  { id: 'plate', label: 'Switch plate', detail: 'Brass, for a deeper, quieter sound', content: <Plate fill="#b45309">{grid((x, y, i) => <rect key={i} x={x} y={y} width="11" height="16" rx="1.5" fill="#1c1917" />)}</Plate> },
  { id: 'switches', label: 'Switches', detail: 'Pre-lubed linears, 45 g', content: <Plate fill="#0000">{grid((x, y, i) => <rect key={i} x={x + 0.5} y={y + 1} width="10" height="14" rx="2" fill={i % 7 === 0 ? '#ef4444' : '#e5e7eb'} />)}</Plate> },
  {
    id: 'keycaps',
    label: 'Keycaps',
    detail: 'Double-shot PBT, Savanna colourway',
    content: <Plate fill="#0000">{grid((x, y, i) => <rect key={i} x={x - 1} y={y - 1} width="13" height="19" rx="3" fill={i === 0 || i === 47 || i % 11 === 0 ? '#f97316' : '#f5f0e6'} stroke="#d6cfc0" />)}</Plate>,
  },
]

function AgentDemo() {
  const flow: AgentState[] = ['listening', 'thinking', 'searching', 'working', 'done']
  const [i, setI] = useState(-1)
  const state: AgentState = i < 0 ? 'idle' : flow[i]

  useEffect(() => {
    if (i < 0 || i >= flow.length - 1) return
    const t = window.setTimeout(() => setI(i + 1), 1600)
    return () => window.clearTimeout(t)
  }, [i, flow.length])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        {(['idle', 'thinking', 'searching', 'listening', 'working', 'done', 'error'] as AgentState[]).map((s) => (
          <AgentStatus key={s} state={s} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white/[0.04] p-5">
        <button type="button" onClick={() => setI(0)} className="rounded-full bg-violet-500 px-5 py-2.5 font-semibold">
          Ask “Can I afford Mombasa in December?”
        </button>
        <AgentStatus state={state} label={state === 'done' ? 'Yes — KES 18,400 left after the trip' : undefined} />
      </div>
    </div>
  )
}

function DotMatrixDemo() {
  const [left, setLeft] = useState(12400)
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="rounded-3xl bg-[#14112b] p-6 text-violet-100">
        <p className="text-xs tracking-widest text-violet-300/70 uppercase">Left to spend · 9 days left</p>
        <div className="mt-3">
          <DotMatrixNumber value={`KES ${left.toLocaleString('en-KE')}`} height="3rem" />
        </div>
        <TickMeter className="mt-6 text-violet-300" value={30000 - left} max={30000} label="Monthly budget used" valueText={`KES ${(30000 - left).toLocaleString('en-KE')} of 30,000 spent`} startCaption="KES 0" endCaption="KES 30,000" />
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            ['Lunch −650', -650],
            ['Matatu −120', -120],
            ['Refund +2,000', 2000],
          ].map(([text, delta]) => (
            <button key={text} type="button" onClick={() => setLeft((n) => Math.max(0, n + (delta as number)))} className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
              {text}
            </button>
          ))}
        </div>
      </div>
      <div className="grid content-center gap-6 rounded-3xl bg-black p-6 text-amber-400">
        <DotMatrixNumber value="12:45" height="4rem" />
        <DotMatrixNumber value="+24%" height="2.5rem" color="#4ade80" />
      </div>
    </div>
  )
}

const FLUTED_BG = (
  <div className="h-full w-full bg-[#1a1033]">
    <div className="absolute top-[10%] left-[15%] size-72 rounded-full bg-violet-500 blur-3xl" />
    <div className="absolute right-[10%] bottom-[5%] size-80 rounded-full bg-fuchsia-400/80 blur-3xl" />
    <div className="absolute top-[40%] left-[55%] size-40 rounded-full bg-amber-300/80 blur-2xl" />
  </div>
)

export function Batch5Builders() {
  return (
    <>
      <section id="orbit-hero">
        <SectionHeader id="orbit-hero" name="<OrbitHero>">
          The headline sits in the middle with your work floating around it. Photos fly out when the hero appears and
          lean away from your pointer. Good for agencies, salons, clinics and real estate.
        </SectionHeader>
        <OrbitHero photos={ORBIT_PHOTOS} className="bg-[#f4efe7] text-neutral-900">
          <p className="text-sm tracking-widest uppercase opacity-60">Nyumba Studio · Interiors</p>
          <p className="mt-3 font-serif text-5xl leading-none md:text-8xl">
            Rooms people
            <br />
            <em>remember.</em>
          </p>
          <a href="#instant-quote" className="mt-8 inline-block rounded-full bg-neutral-900 px-6 py-3 font-semibold text-white">
            Book a site visit
          </a>
        </OrbitHero>
      </section>

      <section id="split-hero">
        <SectionHeader id="split-hero" name="<SplitHero>">
          The headline breaks open around the product. Scroll: the words slide apart and the product grows into the
          gap. On phones the words stack above and below it.
        </SectionHeader>
        <SplitHero
          as="h2"
          before="Cold"
          after="brewed."
          eyebrow="Kahawa Cold Brew · Nyeri AA"
          product={<img src="/demo/packs/can-mango.svg" alt="" className="w-full drop-shadow-2xl" />}
          className="bg-[#0f2a1d] text-amber-50"
        >
          <a href="#sticky-cta" className="inline-block rounded-full bg-amber-400 px-6 py-3 font-semibold text-black">
            Get a 6-pack · KES 1,800
          </a>
        </SplitHero>
      </section>

      <section id="hotspot-picker">
        <SectionHeader id="hotspot-picker" name="<HotspotPicker>">
          The picture is the menu. Tap a spot on the car to see the services for that area, with prices and a WhatsApp
          booking link. Use it for a face (med spa), a room (renovation) or a body (physio).
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <HotspotPicker
            image={{ src: '/demo/car-side.svg', alt: 'A red sports car, side view' }}
            title="Glossworks services"
            accent="#f87171"
            bookHref={(spot, item) => whatsappHref(PHONE, `Hi Glossworks, I'd like to book: ${item.name} (${spot.label}).`)}
            spots={[
              { id: 'paint', label: 'Paint', x: 70, y: 46, items: [{ name: 'Paint correction', price: 'KES 18,000', note: 'Removes swirls and light scratches' }, { name: 'Ceramic coating', price: 'KES 45,000', note: '3-year protection' }] },
              { id: 'glass', label: 'Windows', x: 52, y: 44, items: [{ name: 'Rain repellent', price: 'KES 2,500' }, { name: 'Tint (3M)', price: 'KES 14,000', note: 'Legal shade, 5-year warranty' }] },
              { id: 'lights', label: 'Headlights', x: 92, y: 60, items: [{ name: 'Headlight restoration', price: 'KES 3,500', note: 'Clears yellowing and haze' }] },
              { id: 'wheels', label: 'Wheels', x: 25, y: 71, items: [{ name: 'Rim deep clean', price: 'KES 2,000' }, { name: 'Caliper paint', price: 'KES 9,000' }] },
              { id: 'interior', label: 'Interior', x: 44, y: 62, items: [{ name: 'Seat shampoo', price: 'KES 4,500' }, { name: 'Odour removal', price: 'KES 2,500', note: 'Ozone treatment' }] },
            ]}
          />
        </div>
      </section>

      <section id="dot-matrix">
        <SectionHeader id="dot-matrix" name="<DotMatrixNumber> + <TickMeter>">
          LED-style numbers that re-light only the digits that change, and a meter made of ticks that fills when it
          scrolls into view. Tap the transactions to see both update.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <DotMatrixDemo />
        </div>
      </section>

      <section id="dot-wave">
        <SectionHeader id="dot-wave" name="<DotWave>">
          A dot-matrix voice wave for voice and AI features. It breathes on its own; tap the button to drive it with
          your voice (the mic is processed on your device only and nothing is recorded).
        </SectionHeader>
        <div className="mx-auto max-w-3xl px-4 pb-24 md:px-8">
          <div className="rounded-3xl bg-[#0e0b1f] p-8 text-center text-violet-100">
            <p className="font-serif text-3xl">Say it out loud.</p>
            <p className="text-violet-200/60">Pesa does the math.</p>
            <DotWave label="Voice wave" allowMic className="mt-6 h-40" />
          </div>
        </div>
      </section>

      <section id="fluted-glass">
        <SectionHeader id="fluted-glass" name="<FlutedGlass>">
          Reeded glass over glowing colour: the premium backdrop behind phone mockups and product shots. Low-tier
          devices keep the ribs but skip the blur.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <FlutedGlass background={FLUTED_BG} className="grid min-h-[34rem] place-items-center rounded-3xl p-6">
            <div className="w-72 rounded-[2.5rem] border border-white/15 bg-black/70 p-6 text-violet-100 shadow-2xl backdrop-blur">
              <p className="text-xs text-violet-300/70">Good evening, Amani</p>
              <p className="mt-6 text-[10px] tracking-widest text-violet-300/60 uppercase">Left to spend</p>
              <DotMatrixNumber value="KES 1,240" height="2rem" className="mt-1" />
              <TickMeter className="mt-4 text-violet-300" value={21} max={30} ticks={36} label="Days of the month gone" valueText="21 of 30 days" />
              <div className="mt-6 rounded-2xl bg-white/5 p-3 text-sm">Mombasa in December still fits. Want the numbers?</div>
            </div>
          </FlutedGlass>
        </div>
      </section>

      <section id="exploded-view">
        <SectionHeader id="exploded-view" name="<ExplodedView>">
          The keyboard builds itself when it appears, then comes apart layer by layer as you scroll, with a label for
          each part. It's CSS 3D on flat art, so it needs no WebGL.
        </SectionHeader>
        <ExplodedView layers={KEYBOARD_LAYERS} label="Exploded view of the Tamu 75 keyboard: case, circuit board, switch plate, switches and keycaps" className="bg-[#e9e6df] text-neutral-900">
          <p className="text-sm tracking-widest uppercase opacity-60">Tamu 75 · Mechanical keyboard</p>
          <p className="mt-2 text-5xl leading-none font-black tracking-tight md:text-7xl">Every layer, considered.</p>
        </ExplodedView>
      </section>

      <section id="sky-scroll">
        <SectionHeader id="sky-scroll" name="<SkyScroll>">
          One night, one feature per line: scroll and the sky glides from 2:47 AM to morning while the clouds drift
          past.
        </SectionHeader>
        <SkyScroll
          steps={[
            { time: '2:47 AM', title: 'Exam at 9. Notes everywhere.', body: 'Snap a photo of any page.', sky: ['#05060f', '#14183a'] },
            { time: '4:10 AM', title: 'Somo turns them into a quiz.', body: 'Questions from your own notes, not the internet.', sky: ['#121a44', '#3b3470'] },
            { time: '5:55 AM', title: 'It drills what you keep missing.', body: 'Spaced repetition, picked for you.', sky: ['#3b3470', '#f08a6a'] },
            { time: '8:20 AM', title: 'You walk in ready.', body: 'Free for KCSE and university students.', sky: ['#7ec8f2', '#fde7c7'], ink: 'dark' },
          ]}
        >
          <div className="mx-auto max-w-sm rounded-3xl border border-white/20 bg-white/10 p-5 text-left backdrop-blur">
            <p className="text-xs opacity-70">Question 4 of 12</p>
            <p className="mt-2 font-semibold">What does the mitochondria produce?</p>
            <ul className="mt-3 space-y-2 text-sm">
              {['Glucose', 'ATP (energy)', 'Protein'].map((a) => (
                <li key={a} className="rounded-xl bg-white/10 px-3 py-2">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </SkyScroll>
      </section>

      <section id="code-input">
        <SectionHeader id="code-input" name="<CodeInput>">
          QR table ordering: the waiter approves your table and you type its one-time code. It looks like four boxes
          but it's one real input, so paste and SMS autofill work. Three wrong tries locks it. (Demo code: 4821.)
        </SectionHeader>
        <div className="mx-auto max-w-md px-4 pb-24 md:px-8">
          <div className="rounded-3xl bg-white/[0.04] p-6">
            <p className="text-sm text-white/50">Tamu Grill · Westlands</p>
            <p className="text-2xl font-black">Table 5</p>
            <CodeInput
              className="mt-5"
              label="Table code"
              hint="Your waiter shows it on their phone after you tap Request to order."
              onVerify={async (code) => {
                await new Promise((r) => setTimeout(r, 500))
                return code === '4821'
              }}
              successMessage="You're in! Orders from this table go straight to the kitchen."
              lockedMessage="Locked after 3 wrong tries. Ask your waiter for a new code."
            />
          </div>
        </div>
      </section>

      <section id="message-flood">
        <SectionHeader id="message-flood" name="<MessageFlood>">
          A story block for auto-reply and booking services: unanswered messages pile up, then a sweep clears them and
          the resolution appears.
        </SectionHeader>
        <div className="mx-auto max-w-4xl px-4 pb-24 md:px-8">
          <MessageFlood
            className="bg-gradient-to-b from-neutral-800 to-black"
            label="Customer messages pile up unanswered until an auto-reply system answers all of them and books the job."
            messages={['Price?', 'Are you open?', 'can you come today?', 'hello??', 'how much for 2 cars', 'is this the right number?', 'do you do trucks?', 'available tomorrow?', 'anyone?', 'quote?', 'hi', 'M-Pesa ok?', 'still open??', 'location pls']}
            headline={
              <>
                Every lead you don't answer…
                <br />
                <span className="text-rose-400">goes to the next shop.</span>
              </>
            }
            resolution={
              <div>
                <p className="text-4xl font-black md:text-6xl">Answered in 8 seconds.</p>
                <p className="mt-3 inline-block rounded-full bg-emerald-400 px-4 py-2 font-semibold text-black">Booked: Full detail · Sat 10:00 ✓</p>
              </div>
            }
          />
        </div>
      </section>

      <section id="instant-quote">
        <SectionHeader id="instant-quote" name="<InstantQuote>">
          Pick a vehicle, a package and add-ons; the price updates live and one tap books on WhatsApp with the whole
          order typed out.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <InstantQuote
            title="Get your price in 10 seconds"
            groups={DETAIL_GROUPS}
            bookHref={(summary) => whatsappHref(PHONE, `Hi Glossworks! I'd like to book:\n${summary}`)}
            footnote="Final price confirmed when we see the car. Pay with M-Pesa after the job."
          />
        </div>
      </section>

      <section id="agent-status">
        <SectionHeader id="agent-status" name="<AgentStatus>">
          One orb per AI state, so people can tell at a glance whether it's listening, thinking or done. Press the
          button to run through a full answer.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <AgentDemo />
        </div>
      </section>
    </>
  )
}
