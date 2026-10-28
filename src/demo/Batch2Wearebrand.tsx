import { useState } from 'react'
import {
  BlueprintReveal,
  BuildingExplorer,
  CinematicVideoHero,
  Coverflow,
  PlayableHero,
  SeatPicker,
  SignatureDraw,
  SpecCallouts,
  TestimonialTunnel,
  VirtualAisle,
  whatsappHref,
} from '../kit'
import { SectionHeader } from './layout'

const AISLE = [
  ['box-unga', 'Unga', 'KES 210'],
  ['box-chai', 'Chai leaves', 'KES 340'],
  ['can-mango', 'Mango fizz', 'KES 120'],
  ['moringa', 'Moringa', 'KES 650'],
  ['box-crisps', 'Crisps', 'KES 150'],
  ['can-lime', 'Lime fizz', 'KES 120'],
  ['baobab', 'Baobab', 'KES 700'],
  ['box-cereal', 'Cereal', 'KES 480'],
  ['hibiscus', 'Hibiscus', 'KES 590'],
  ['can-stevia', 'Zero sugar', 'KES 130'],
  ['turmeric', 'Turmeric', 'KES 520'],
  ['amaranth', 'Amaranth', 'KES 610'],
].map(([file, name, price]) => ({ id: file, name, price, image: `/demo/packs/${file}.svg` }))

const PLAN = [
  'M40 40 H760 V460 H40 Z',
  'M300 40 V220',
  'M300 280 V460',
  'M300 250 H520',
  'M520 40 V180',
  'M520 240 V460',
  'M560 250 H760',
  'M300 220 A 30 30 0 0 1 330 250',
  'M520 180 A 30 30 0 0 0 550 210',
  'M80 80 H240 V180 H80 Z',
  'M100 300 H260 V420 H100 Z M100 330 H260',
  'M340 300 H480 V400 H340 Z',
  'M600 80 H720 V200 H600 Z',
  'M600 300 A 50 50 0 1 0 700 300 A 50 50 0 1 0 600 300',
]

// A loose hand-written "Jambo" in single strokes, with a swash underneath.
const JAMBO = [
  'M70 30 C 90 30, 95 40, 90 70 C 85 110, 70 135, 45 130 C 25 126, 25 105, 45 100',
  'M120 85 C 100 75, 95 110, 112 112 C 125 113, 130 95, 132 85 C 130 100, 128 112, 140 112',
  'M150 112 C 152 98, 154 88, 156 84 C 160 92, 160 105, 162 112 C 165 95, 172 82, 180 86 C 186 92, 184 105, 186 112 C 190 95, 197 82, 205 86 C 211 92, 209 105, 214 112',
  'M228 112 C 232 80, 240 40, 246 30 C 250 26, 252 40, 240 80 C 236 100, 238 112, 250 112 C 266 112, 270 90, 256 86 C 248 84, 242 92, 240 100',
  'M290 88 C 276 88, 272 112, 288 113 C 304 114, 306 88, 290 88 C 296 88, 302 92, 312 90',
  'M40 140 C 140 126, 260 126, 350 138',
]

const PASSES = [
  { from: 'NBO', to: 'MBA', name: 'Achieng O.', time: '07:40', gate: 'B4', seat: '12A' },
  { from: 'NBO', to: 'DXB', name: 'Kamau N.', time: '10:15', gate: 'A2', seat: '3C' },
  { from: 'MBA', to: 'ZNZ', name: 'Fatma H.', time: '12:05', gate: 'C1', seat: '7F' },
  { from: 'NBO', to: 'LHR', name: 'Otieno J.', time: '23:30', gate: 'A9', seat: '44K' },
  { from: 'KIS', to: 'NBO', name: 'Wanjiru M.', time: '16:20', gate: 'B1', seat: '9B' },
]

export function Batch2Wearebrand() {
  const [booking, setBooking] = useState<string>()

  return (
    <>
      <section id="virtual-aisle">
        <SectionHeader id="virtual-aisle" name="<VirtualAisle>">
          Scroll to walk down the aisle, with products on both shelves. This is CSS 3D, not WebGL, so it runs well on
          mid-range devices. Low tier gets a product grid.
        </SectionHeader>
        <VirtualAisle items={AISLE} label="Duka la Mtaa — snacks and pantry aisle" className="bg-[#dfe7f2] text-neutral-900">
          <p className="absolute top-6 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-5 py-2 text-sm font-bold tracking-widest text-white uppercase">
            Aisle 4 · Pantry
          </p>
        </VirtualAisle>
      </section>

      <section id="cinematic-video-hero">
        <SectionHeader id="cinematic-video-hero" name="<CinematicVideoHero>">
          A full-screen looping clip with a pause button. No demo video is included (there is no ffmpeg on this PC), so
          it falls back to the poster. Drop a short clip at <code>public/demo/hero.webm</code> or{' '}
          <code>hero.mp4</code> to see it play.
        </SectionHeader>
        <CinematicVideoHero
          poster="/demo/caramel-poster.svg"
          sources={[
            { src: '/demo/hero.webm', type: 'video/webm' },
            { src: '/demo/hero.mp4', type: 'video/mp4' },
          ]}
          className="min-h-[80svh] text-white"
        >
          <div className="mx-auto flex min-h-[80svh] max-w-6xl items-end px-4 pb-16 md:px-8">
            <div>
              <p className="text-sm tracking-[0.3em] text-amber-200 uppercase">Tamu Confectioners · Since 1987</p>
              <p className="mt-3 font-serif text-5xl leading-none md:text-7xl">Poured slowly.</p>
            </div>
          </div>
        </CinematicVideoHero>
      </section>

      <section id="building-explorer">
        <SectionHeader id="building-explorer" name="<BuildingExplorer>">
          Click or tab to a floor: it slides out and the panel shows how many units are left.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <BuildingExplorer
            enquireHref={(f) => whatsappHref('0712 345 678', `Hi, I'm interested in ${f.label} at Riverside Heights.`)}
            floors={[
              { id: 'g', label: 'Ground', type: 'Retail & lobby', available: 2, total: 6, price: 'From KES 120K / month' },
              { id: '1', label: 'Level 1', type: '1 bedroom', available: 0, total: 8 },
              { id: '2', label: 'Level 2', type: '1 & 2 bedroom', available: 3, total: 8, price: 'From KES 6.2M' },
              { id: '3', label: 'Level 3', type: '2 bedroom', available: 5, total: 8, price: 'From KES 8.5M' },
              { id: '4', label: 'Level 4', type: '3 bedroom', available: 4, total: 6, price: 'From KES 12.9M' },
              { id: 'ph', label: 'Penthouse', type: '4 bedroom + roof terrace', available: 1, total: 2, price: 'KES 34M' },
            ]}
          />
        </div>
      </section>

      <section id="seat-picker">
        <SectionHeader id="seat-picker" name="<SeatPicker>">
          Pick seats for a screening. The total updates live, and checkout passes the seats and total to your M-Pesa
          flow. {booking && <span className="text-emerald-400">{booking}</span>}
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <SeatPicker
            rows={['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((label, i) => ({ label, seats: 14, tier: i >= 6 ? 'vip' : 'standard' }))}
            taken={['C6', 'C7', 'D7', 'D8', 'E2', 'F10', 'F11', 'G7', 'G8', 'H1', 'H2']}
            prices={{ standard: 650, vip: 1200 }}
            aisles={[3, 11]}
            onCheckout={(seats, total) => setBooking(`onCheckout: ${seats.join(', ')} — KES ${total.toLocaleString()}`)}
          />
        </div>
      </section>

      <section id="blueprint-reveal">
        <SectionHeader id="blueprint-reveal" name="<BlueprintReveal>">
          Scroll and the floor plan draws itself line by line, with room names appearing at the end.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <BlueprintReveal
            paths={PLAN}
            viewBox="0 0 800 500"
            label="Floor plan of a 3-bedroom apartment"
            className="rounded-2xl bg-[#04101f] p-4"
            labels={[
              { x: 160, y: 215, text: 'Bedroom' },
              { x: 410, y: 140, text: 'Living' },
              { x: 410, y: 440, text: 'Kitchen' },
              { x: 660, y: 240, text: 'Master' },
              { x: 180, y: 445, text: 'Bedroom 2' },
            ]}
          />
        </div>
      </section>

      <section id="signature-draw">
        <SectionHeader id="signature-draw" name="<SignatureDraw>">
          A hand-lettered logo that writes itself when it scrolls into view. Export single-stroke paths of your client's
          logo from Figma or Illustrator.
        </SectionHeader>
        <div className="mx-auto grid max-w-5xl place-items-center rounded-3xl bg-[#f7d22e] px-4 py-16 text-[#c0261c] md:px-8">
          <SignatureDraw paths={JAMBO} viewBox="0 0 400 160" label="Jambo" strokeWidth={7} className="w-full max-w-xl" />
          <p className="mt-2 font-black tracking-widest text-[#c0261c] uppercase">Burgers · Westlands</p>
        </div>
      </section>

      <section id="spec-callouts">
        <SectionHeader id="spec-callouts" name="<SpecCallouts>">
          Leader lines draw out to each feature. On phones they become numbered dots and a list.
        </SectionHeader>
        <div className="mx-auto max-w-5xl rounded-3xl bg-[radial-gradient(circle,#7c1d6f,#1a0418_70%)] px-4 py-10 md:px-8">
          <SpecCallouts
            image="/demo/packs/can-stevia.svg"
            alt="Zero sugar soda can"
            accent="#f0abfc"
            callouts={[
              { x: 40, y: 28, side: 'left', title: 'Stevia sweetened', text: 'Zero sugar, zero aftertaste.' },
              { x: 38, y: 60, side: 'left', title: 'Kenyan purple tea', text: 'Antioxidants from Nandi Hills.' },
              { x: 60, y: 35, side: 'right', title: '12 calories', text: 'Per 330 ml can.' },
              { x: 62, y: 70, side: 'right', title: 'Recyclable can', text: 'Infinitely recyclable aluminium.' },
            ]}
          />
        </div>
      </section>

      <section id="testimonial-tunnel">
        <SectionHeader id="testimonial-tunnel" name="<TestimonialTunnel>">
          Scroll: client quotes fly past you on different sides.
        </SectionHeader>
        <TestimonialTunnel
          className="bg-[#0d1f17]"
          testimonials={[
            { quote: 'Our bookings doubled in the first month after launch.', name: 'Wanjiku M.', role: 'Founder, Glow Salon' },
            { quote: 'Customers now pay with M-Pesa straight from the site — no more back-and-forth.', name: 'Brian O.', role: 'Pwani Cargo' },
            { quote: 'The site loads fast even on my customers’ cheap phones.', name: 'Halima A.', role: 'Duka la Mtaa' },
            { quote: 'People share our 3D plot map on WhatsApp all the time.', name: 'Peter K.', role: 'Kitengela Gardens' },
            { quote: 'Finally a website that looks as good as our food.', name: 'Achieng N.', role: 'Jambo Burgers' },
            { quote: 'Delivered on time, explained everything, still answers my calls.', name: 'Mwangi T.', role: 'Tausi Motors' },
          ]}
        >
          <p className="text-center font-serif text-4xl text-white/90 md:text-6xl">
            What clients
            <br />
            <em>say about us</em>
          </p>
        </TestimonialTunnel>
      </section>

      <section id="coverflow">
        <SectionHeader id="coverflow" name="<Coverflow>">
          Swipe, drag, click a side card, or focus the carousel and use the arrow keys.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <Coverflow
            label="Boarding passes"
            items={PASSES}
            initialIndex={2}
            itemLabel={(p) => `${p.from} to ${p.to}, ${p.name}`}
            renderItem={(p, active) => (
              <div className={`overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-2xl ${active ? '' : 'brightness-90'}`}>
                <div className="flex items-center justify-between bg-[#0b3a8f] px-4 py-3 text-white">
                  <span className="text-xs font-bold tracking-widest">SAFARI AIR</span>
                  <span className="text-xs">Boarding pass</span>
                </div>
                <div className="flex items-center justify-between px-4 pt-4">
                  <span className="text-4xl font-black">{p.from}</span>
                  <span aria-hidden>✈</span>
                  <span className="text-4xl font-black">{p.to}</span>
                </div>
                <dl className="grid grid-cols-3 gap-2 px-4 py-4 text-xs">
                  <div><dt className="text-neutral-500">Passenger</dt><dd className="font-semibold">{p.name}</dd></div>
                  <div><dt className="text-neutral-500">Boards</dt><dd className="font-semibold">{p.time}</dd></div>
                  <div><dt className="text-neutral-500">Seat</dt><dd className="font-semibold">{p.seat}</dd></div>
                </dl>
                <div aria-hidden className="mx-4 mb-4 h-10 bg-[repeating-linear-gradient(90deg,#111_0_2px,transparent_2px_5px,#111_5px_6px,transparent_6px_9px)]" />
              </div>
            )}
          />
        </div>
      </section>

      <section id="playable-hero">
        <SectionHeader id="playable-hero" name="<PlayableHero>">
          Drag back from the ball and release to putt (or click the green and press Space). Sinking it reveals a
          discount code, and anyone can skip the game.
        </SectionHeader>
        <PlayableHero
          className="min-h-[70svh] text-white"
          reward={
            <div>
              <p className="text-4xl font-black md:text-6xl">10% off your first round</p>
              <p className="mt-3 inline-block rounded-xl bg-white px-4 py-2 font-mono text-2xl font-bold text-green-800">KAREN10</p>
            </div>
          }
        >
          <p className="font-serif text-3xl md:text-5xl">Sink it to win.</p>
          <p className="mt-1 text-white/80">Karen Greens Golf Club</p>
        </PlayableHero>
      </section>
    </>
  )
}
