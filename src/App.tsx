import { useRef, useState } from 'react'
import { CoconutChunk, CoconutHalf, Droplet, Leaf, MilkBottle } from './demo/ParallaxArt'
import { Batch2DesignTechie } from './demo/Batch2DesignTechie'
import { Batch3Community } from './demo/Batch3Community'
import { Batch4Backlog } from './demo/Batch4Backlog'
import { Batch5Builders } from './demo/Batch5Builders'
import { Batch6Backlog } from './demo/Batch6Backlog'
import { Batch7LogoDesign } from './demo/Batch7LogoDesign'
import { Batch2Wearebrand } from './demo/Batch2Wearebrand'
import { DemoCard, GroupBanner, SectionHeader } from './demo/layout'
import { BATCH_2_START, GROUPS, numberOf } from './demo/sections'
import { TierPanel } from './demo/TierPanel'
import {
  BeforeAfter,
  ConstellationField,
  DeviceMockup,
  gridPlots,
  KineticHeadline,
  ParallaxStage,
  PlotMap,
  ProcessTimeline,
  Product3DHero,
  ProductConfigurator,
  ProductRail,
  RouteGlobe,
  ScrollSequence,
  StickyCTA,
  whatsappHref,
  type Plot,
} from './kit'

const CITIES = [
  { name: 'Nairobi', lat: -1.29, lng: 36.82 },
  { name: 'Mombasa', lat: -4.04, lng: 39.67 },
  { name: 'Kampala', lat: 0.35, lng: 32.58 },
  { name: 'Dubai', lat: 25.2, lng: 55.27 },
  { name: 'Guangzhou', lat: 23.13, lng: 113.26 },
  { name: 'Rotterdam', lat: 51.92, lng: 4.48 },
]

const PLOT_STATUS: Plot['status'][] = ['available', 'sold', 'available', 'reserved', 'available', 'sold', 'available', 'available', 'reserved', 'available', 'sold', 'available']
const PLOTS: Plot[] = [
  ...gridPlots(2, 6, { x: 60, y: 60, width: 130, height: 180, gap: 14, prefix: 'A' }),
  ...gridPlots(1, 6, { x: 60, y: 470, width: 130, height: 100, gap: 14, prefix: 'B' }),
].map((p, i) => ({
  ...p,
  status: PLOT_STATUS[i % PLOT_STATUS.length],
  size: p.id.startsWith('A') ? '50 × 100 ft' : '40 × 80 ft',
  price: p.id.startsWith('A') ? 'KES 1.45M' : 'KES 980K',
}))

export default function App() {
  const contactRef = useRef<HTMLElement>(null)
  const [mpesaClicked, setMpesaClicked] = useState(false)
  const [railPick, setRailPick] = useState<string>()

  return (
    <div className="min-h-svh bg-neutral-950 text-white">
      <header className="mx-auto max-w-5xl px-4 pt-20 pb-8 md:px-8">
        <p className="text-sm tracking-widest text-white/50 uppercase">Components kit · playground</p>
        <h1 className="mt-3 text-5xl font-black tracking-tight md:text-7xl">
          One signature moment.
          <br />
          <span className="text-emerald-400">Fast on every device.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-white/70">
          Sixteen components from each of the first two Instagram designers, twenty-five from the wider design
          community, twelve sections from four builder accounts, ten big-swing pieces from the research backlog, five
          logo-design storytelling pieces, plus two foundations. Use the tier links in the last section to see how everything degrades on low-end phones.
        </p>
        <nav className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {GROUPS.map((g, gi) => (
            <div key={g.title}>
              <p className="mb-2 text-sm text-white/50">{g.title}</p>
              <ul className="flex flex-wrap gap-2">
                {g.items.map(([id, name], i) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className={`block rounded-full border px-3 py-1.5 font-mono text-xs hover:border-white/50 ${
                        gi < 2 && i >= BATCH_2_START ? 'border-emerald-400/40' : 'border-white/15'
                      }`}
                    >
                      {String(numberOf(id)).padStart(2, '0')} {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </header>

      {/* ───────────────────────── Part 1: @w.wearebrand ───────────────────────── */}
      <GroupBanner index={0} />

      <section id="scroll-sequence">
        <SectionHeader id="scroll-sequence" name="<ScrollSequence>">
          Scroll down: the burger separates layer by layer. These are 60 plain images drawn to a canvas, not live 3D.
          The headline fades using the <code>--progress</code> CSS variable.
        </SectionHeader>
        <ScrollSequence
          frameCount={60}
          frameUrl={(i) => `/demo/sequence/frame-${String(i + 1).padStart(3, '0')}.svg`}
          alt="A burger whose layers separate to show bun, patty, cheese, lettuce and tomato"
          className="bg-[#0b0706]"
        >
          <div className="flex h-full flex-col justify-between p-6 md:p-12">
            <h3 className="text-4xl font-black tracking-tight uppercase md:text-7xl" style={{ opacity: 'calc(1 - var(--progress) * 2.5)' }}>
              Built
              <br />
              layer by layer
            </h3>
            <p className="self-end text-right text-lg md:text-2xl" style={{ opacity: 'calc((var(--progress) - 0.6) * 2.5)' }}>
              Six layers. Zero shortcuts.
              <br />
              <span className="text-amber-400">Order the Classic — KES 850</span>
            </p>
          </div>
        </ScrollSequence>
      </section>

      <section id="product-3d-hero">
        <SectionHeader id="product-3d-hero" name="<Product3DHero>">
          Move your mouse over the can. A placeholder model is shown until you pass a Blender <code>modelUrl</code>.
          three.js only downloads on mid/high devices once this hero is near the screen; low tier gets the poster.
        </SectionHeader>
        <Product3DHero
          accent="#c8a24a"
          className="min-h-[80svh] bg-[radial-gradient(circle_at_70%_50%,#1f3b2d,#07110c)]"
          stageClassName="absolute inset-0 opacity-40 md:inset-y-0 md:right-0 md:left-auto md:w-1/2 md:opacity-100"
          fallback={<img src="/demo/product-poster.svg" alt="" className="h-full w-full object-cover object-right" />}
        >
          <div className="pointer-events-none mx-auto flex min-h-[80svh] max-w-6xl items-center px-4 md:px-8">
            <div className="pointer-events-auto max-w-md">
              <p className="text-sm tracking-widest text-amber-300 uppercase">Kahawa Cold Brew</p>
              <h3 className="mt-3 text-5xl leading-none font-black tracking-tight uppercase md:text-7xl">
                Kenyan AA.
                <br />
                Ice cold.
              </h3>
              <p className="mt-4 text-white/70">Single-origin beans from Nyeri, brewed for 18 hours.</p>
              <a href="#sticky-cta" className="mt-6 inline-block rounded-full bg-amber-400 px-6 py-3 font-semibold text-black">
                Get a 6-pack
              </a>
            </div>
          </div>
        </Product3DHero>
      </section>

      <section id="route-globe">
        <SectionHeader id="route-globe" name="<RouteGlobe>">
          The freight-forwarder hero: a dotted globe with routes and travelling pulses, turned to face Nairobi. Low
          tier gets a flat SVG route map instead (also exported on its own as <code>&lt;RouteMap&gt;</code>).
        </SectionHeader>
        <RouteGlobe
          cities={CITIES}
          routes={[
            { from: 'Nairobi', to: 'Mombasa' },
            { from: 'Nairobi', to: 'Kampala' },
            { from: 'Mombasa', to: 'Dubai' },
            { from: 'Mombasa', to: 'Guangzhou' },
            { from: 'Dubai', to: 'Rotterdam' },
          ]}
          focus="Nairobi"
          label="Shipping routes from Nairobi and Mombasa to Kampala, Dubai, Guangzhou and Rotterdam"
          className="min-h-[80svh] bg-[#050a14] text-sky-100"
        >
          <div className="pointer-events-none mx-auto flex min-h-[80svh] max-w-6xl items-end px-4 pb-12 md:px-8">
            <div>
              <p className="text-sm tracking-widest text-sky-300 uppercase">One operator</p>
              <p className="mt-2 text-5xl leading-none font-black tracking-tight uppercase md:text-7xl">
                Every leg
                <br />
                of the journey
              </p>
            </div>
          </div>
        </RouteGlobe>
      </section>

      <section id="constellation-field">
        <SectionHeader id="constellation-field" name="<ConstellationField>">
          Move your pointer over the panel: nearby points reach toward it. A plain 2D canvas that only animates while
          visible. Put collage art, a statue cut-out or a headline on top.
        </SectionHeader>
        <ConstellationField color="#bae6fd" className="min-h-[70svh] bg-gradient-to-b from-[#0b3a8f] to-[#1d6fd1]">
          <div className="mx-auto flex min-h-[70svh] max-w-5xl flex-col justify-center px-4 md:px-8">
            <p className="font-serif text-5xl italic md:text-7xl">Ideas make you appear.</p>
            <p className="mt-4 max-w-md text-sky-100/80">A studio for brands that want to be remembered.</p>
          </div>
        </ConstellationField>
      </section>

      <section id="product-rail">
        <SectionHeader id="product-rail" name="<ProductRail>">
          Products hanging on a rail, like a real shop. Hover to lift a piece, click to pick it. On phones the rail
          scrolls sideways. {railPick && <span className="text-emerald-400">onSelect fired: {railPick}</span>}
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-12 md:px-8">
          <ProductRail
            label="New season collection"
            onSelect={(item) => setRailPick(item.name)}
            items={[
              { id: 'linen-tee', name: 'Linen tee', price: 'KES 1,800', image: '/demo/rail/linen-tee.svg' },
              { id: 'kitenge-shirt', name: 'Kitenge shirt', price: 'KES 3,200', image: '/demo/rail/kitenge-shirt.svg' },
              { id: 'charcoal-hoodie', name: 'Charcoal hoodie', price: 'KES 4,500', image: '/demo/rail/charcoal-hoodie.svg' },
              { id: 'sage-dress', name: 'Sage dress', price: 'KES 5,200', image: '/demo/rail/sage-dress.svg' },
              { id: 'denim-jacket', name: 'Denim jacket', price: 'KES 6,800', image: '/demo/rail/denim-jacket.svg' },
              { id: 'mustard-hoodie', name: 'Mustard hoodie', price: 'KES 4,500', image: '/demo/rail/mustard-hoodie.svg' },
            ]}
          />
        </div>
      </section>

      <section id="kinetic-headline">
        <SectionHeader id="kinetic-headline" name="<KineticHeadline>">
          Words rise into place when the headline appears, and the lines drift apart as you scroll. Screen readers
          hear the sentence once.
        </SectionHeader>
        <div className="overflow-hidden px-4 pb-24 md:px-8">
          <KineticHeadline
            lines={['Websites that', 'move your brand', 'forward.']}
            highlight={['move', 'forward.']}
            accent="#34d399"
            className="text-[13vw] md:text-[9vw]"
          />
        </div>
      </section>

      <BatchDivider />
      <Batch2Wearebrand />

      {/* ───────────────────────── Part 2: @design.techie ───────────────────────── */}
      <GroupBanner index={1} />

      <section id="process-timeline">
        <SectionHeader id="process-timeline" name="<ProcessTimeline>">
          A numbered story that fills its line as you read, e.g. a delivery journey for a logistics client.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <ProcessTimeline
            accent="#10b981"
            steps={[
              { title: 'Order placed', description: 'Book a pickup on the website or WhatsApp, and pay with M-Pesa.', media: <DemoCard label="Booking form" /> },
              { title: 'Picked up', description: 'A rider collects the parcel within 2 hours anywhere in Nairobi.', media: <DemoCard label="Rider assigned" /> },
              { title: 'In transit', description: 'Track the parcel live, from Mombasa Road to Mombasa.', media: <DemoCard label="Live map" /> },
              { title: 'Delivered', description: 'Signed for, with a photo, and an SMS receipt to both sides.', media: <DemoCard label="Proof of delivery" /> },
            ]}
          />
        </div>
      </section>

      <section id="before-after">
        <SectionHeader id="before-after" name="<BeforeAfter>">
          Drag the handle, or tab to it and use the arrow keys. Use it in redesign case studies and sales pitches.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <BeforeAfter
            before={{ src: '/demo/before.svg', alt: 'Old cluttered restaurant website with blue links and grey boxes' }}
            after={{ src: '/demo/after.svg', alt: 'Redesigned restaurant website with a bold headline and WhatsApp order button' }}
            initial={55}
          />
        </div>
      </section>

      <section id="device-mockup">
        <SectionHeader id="device-mockup" name="<DeviceMockup>">
          Show the website and the mobile version side by side. Full-page screenshots scroll slowly inside the
          screens while they are visible.
        </SectionHeader>
        <div className="mx-auto grid max-w-6xl items-end gap-10 px-4 pb-24 md:grid-cols-[2fr_1fr] md:px-8">
          <DeviceMockup device="laptop" src="/demo/long-site.svg" alt="Samli Shamba ghee website, full page" autoScroll />
          <DeviceMockup device="phone" src="/demo/phone-app.svg" alt="Grocery delivery app home screen" autoScroll scrollSpeed={90} />
        </div>
      </section>

      <section id="plot-map">
        <SectionHeader id="plot-map" name="<PlotMap>">
          Click or tab to a plot to see its size and price, filter by availability, and switch between the tilted 3D
          view and a flat view. It's SVG, not WebGL, so it runs on any phone.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <PlotMap
            plots={PLOTS}
            viewBox="0 0 960 620"
            enquireHref={(p) => whatsappHref('0712 345 678', `Hi, is plot ${p.label} at Kitengela Gardens available?`)}
            backdrop={
              <>
                <rect width="960" height="620" rx="24" fill="#1c2a1f" />
                <rect x="40" y="440" width="880" height="20" fill="#4b4b4b" />
                <text x="900" y="455" textAnchor="end" fontSize="13" fill="#bbb">
                  Access road
                </text>
                {[880, 920].map((x) => (
                  <circle key={x} cx={x} cy={110} r={22} fill="#2f6b43" />
                ))}
              </>
            }
          />
        </div>
      </section>

      <section id="product-configurator">
        <SectionHeader id="product-configurator" name="<ProductConfigurator>">
          “Try before you buy”: pick a wall finish and see the room change. The same component works for lamp
          lighting, sofa fabrics or car colours, using one render per option.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <ProductConfigurator
            title="Wall finish"
            variants={[
              { id: 'marble', label: 'Statuario marble', image: '/demo/room/marble.svg', alt: 'Living room with white marble wall', swatch: 'linear-gradient(135deg,#f3f2ee,#bdb9b0)', price: 'KES 14,500 / m²', description: 'Wall-to-wall marble cladding.' },
              { id: 'walnut', label: 'Walnut panels', image: '/demo/room/walnut.svg', alt: 'Living room with walnut wood wall panels', swatch: '#5b3a24', price: 'KES 9,800 / m²', description: 'Warm vertical wood panelling.' },
              { id: 'sage', label: 'Sage limewash', image: '/demo/room/sage.svg', alt: 'Living room with sage green limewash wall', swatch: '#9fb59a', price: 'KES 2,400 / m²', description: 'Soft, hand-brushed texture.' },
              { id: 'terracotta', label: 'Terracotta plaster', image: '/demo/room/terracotta.svg', alt: 'Living room with terracotta plaster wall', swatch: '#c46a4a', price: 'KES 3,100 / m²', description: 'Earthy, matte finish.' },
            ]}
          />
        </div>
      </section>

      <section id="parallax-stage">
        <SectionHeader id="parallax-stage" name="<ParallaxStage>">
          Move your pointer around the bottle and scroll past it: the coconut pieces and drops move at different
          depths. Blurred layers read as nearer.
        </SectionHeader>
        <ParallaxStage
          className="h-[80svh] bg-gradient-to-br from-sky-300 to-sky-500"
          layers={[
            { content: <CoconutHalf />, x: 22, y: 70, depth: 0.6, size: '11rem', rotate: -12 },
            { content: <CoconutHalf />, x: 80, y: 30, depth: -0.4, size: '8rem', rotate: 160 },
            { content: <CoconutChunk />, x: 32, y: 25, depth: 1, size: '5rem', rotate: 20, blur: 2 },
            { content: <CoconutChunk />, x: 72, y: 75, depth: 0.8, size: '6rem', rotate: -30 },
            { content: <Droplet />, x: 62, y: 18, depth: 1.2, size: '2rem' },
            { content: <Droplet />, x: 40, y: 82, depth: -0.6, size: '1.5rem' },
            { content: <Droplet />, x: 86, y: 60, depth: 1.4, size: '2.5rem', blur: 3 },
            { content: <Leaf />, x: 14, y: 30, depth: -0.8, size: '9rem', rotate: 25 },
            { content: <Leaf />, x: 88, y: 88, depth: 0.5, size: '10rem', rotate: -20 },
          ]}
        >
          <MilkBottle />
        </ParallaxStage>
      </section>

      <BatchDivider />
      <Batch2DesignTechie />

      {/* ───────────────────────── Part 3: wider design community ───────────────────────── */}
      <GroupBanner index={2} />
      <Batch3Community />
      <BatchDivider label="New in batch 4: backlog picks" />
      <Batch4Backlog />

      {/* ───────────────────────── Part 4: builders (batch 5) ───────────────────────── */}
      <GroupBanner index={3} />
      <Batch5Builders />

      {/* ───────────────────────── Part 5: research backlog (batch 6) ───────────────────────── */}
      <GroupBanner index={4} />
      <Batch6Backlog />

      {/* ───────────────────────── Part 6: @poojasharmadesigns (batch 7) ───────────────────────── */}
      <GroupBanner index={5} />
      <Batch7LogoDesign />

      {/* ───────────────────────── Foundations ───────────────────────── */}
      <GroupBanner index={6} />

      <section id="sticky-cta">
        <SectionHeader id="sticky-cta" name="<StickyCTA>">
          The bar at the bottom of the screen (a pill on desktop) appeared once you scrolled past the intro. It hides
          itself while the contact section below is on screen, so it never covers the real form.
          {mpesaClicked && <p className="mt-3 text-emerald-400">“Pay with M-Pesa” clicked — wire your STK push to its onClick.</p>}
        </SectionHeader>
        <StickyCTA
          hideWhileVisible={contactRef}
          actions={[
            { label: 'Order on WhatsApp', href: whatsappHref('0712 345 678', 'Hi! I would like to order the Classic burger.') },
            { label: 'Pay with M-Pesa', variant: 'secondary', onClick: () => setMpesaClicked(true) },
          ]}
        />
      </section>

      <section id="device-tier" className="pb-24">
        <SectionHeader id="device-tier" name="useDeviceTier()">
          Every component above asks this hook how much effect the device can take. Preview the other tiers to check
          the fallbacks.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          <TierPanel />
        </div>
      </section>

      <footer ref={contactRef} className="border-t border-white/10 bg-neutral-900">
        <div className="mx-auto max-w-5xl px-4 py-20 md:px-8">
          <h2 className="text-3xl font-bold">Contact section</h2>
          <p className="mt-2 text-white/60">The sticky bar is hidden while this is visible.</p>
        </div>
      </footer>
    </div>
  )
}

function BatchDivider({ label = 'New in batch 2' }: { label?: string }) {
  return (
    <div className="mx-auto mt-24 max-w-5xl px-4 md:px-8">
      <p className="border-t border-emerald-400/30 pt-4 font-mono text-sm text-emerald-400">{label} ↓</p>
    </div>
  )
}
