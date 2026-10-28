import {
  ArcGallery,
  BurstStage,
  FullBleedSlider,
  HelixField,
  ProductFan,
  ProjectWall,
  RoomTour,
  RotatingBadge,
  ScrollTextReveal,
  SteamRise,
} from '../kit'
import { SectionHeader } from './layout'
import { Leaf, Droplet, MilkBottle } from './ParallaxArt'

const ROOMS = [
  { id: 'living', label: 'Living room', image: '/demo/room/marble.svg', alt: 'Bright living room with marble wall', at: { x: 70, y: 60 }, note: 'Morning light from the east windows.' },
  { id: 'study', label: 'Study', image: '/demo/room/walnut.svg', alt: 'Study with walnut panelling', at: { x: 190, y: 60 }, note: 'Walnut panels, built-in shelves.' },
  { id: 'bedroom', label: 'Master bedroom', image: '/demo/room/sage.svg', alt: 'Bedroom with sage walls', at: { x: 190, y: 160 }, note: 'Opens onto the garden terrace.' },
  { id: 'dining', label: 'Dining', image: '/demo/room/terracotta.svg', alt: 'Dining area with terracotta walls', at: { x: 70, y: 160 }, note: 'Seats eight.' },
]

const PROJECTS = [
  ['after', 'Mama Joy’s Kitchen', 'Restaurant'],
  ['long-site', 'Samli Shamba', 'E-commerce'],
  ['room/walnut', 'Mbao Interiors', 'Interior design'],
  ['product-poster', 'Kahawa Cold Brew', 'Product launch'],
  ['caramel-poster', 'Tamu Confectioners', 'Brand site'],
  ['room/sage', 'Kijani Homes', 'Real estate'],
  ['before', 'Old site audit', 'Case study'],
  ['room/terracotta', 'Udongo Studio', 'Architecture'],
].map(([file, title, tag], i) => ({ id: String(i), title, tag, image: `/demo/${file}.svg`, href: '#arc-gallery' }))

function BrassCup() {
  return (
    <svg viewBox="0 0 220 220" className="w-56" role="img" aria-label="South-Indian style brass filter coffee cup">
      <defs>
        <linearGradient id="brass" x1="0" x2="1">
          <stop offset="0" stopColor="#8a5a12" />
          <stop offset=".35" stopColor="#f4cf6a" />
          <stop offset=".6" stopColor="#d9a53a" />
          <stop offset="1" stopColor="#7a4d0e" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="190" rx="100" ry="18" fill="url(#brass)" />
      <path d="M20 182 Q110 220 200 182 L196 170 Q110 200 24 170 Z" fill="#b8862a" />
      <path d="M60 40 H160 L150 168 Q110 182 70 168 Z" fill="url(#brass)" />
      <ellipse cx="110" cy="40" rx="50" ry="10" fill="#5a3410" />
      <ellipse cx="110" cy="40" rx="50" ry="10" fill="none" stroke="#f4cf6a" strokeWidth="3" />
    </svg>
  )
}

function Bucket() {
  return (
    <svg viewBox="0 0 200 220" className="mx-auto w-48" aria-hidden>
      <path d="M30 40 H170 L150 210 H50 Z" fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${44 + i * 28} 40 H${58 + i * 28} L${60 + i * 22} 210 H${50 + i * 22} Z`} fill="#dc2626" />
      ))}
      <ellipse cx="100" cy="40" rx="72" ry="12" fill="#f5f5f4" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={45 + i * 14} cy={32 - (i % 3) * 8} r="13" fill="#fef3c7" />
      ))}
    </svg>
  )
}

function Kernel() {
  return (
    <svg viewBox="0 0 40 40" className="w-full">
      <circle cx="16" cy="20" r="10" fill="#fef3c7" />
      <circle cx="25" cy="15" r="9" fill="#fffbeb" />
      <circle cx="24" cy="26" r="8" fill="#fde68a" />
    </svg>
  )
}

function Flower() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full bg-pink-200">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="20" cy="11" rx="6" ry="9" fill="#ec4899" transform={`rotate(${r} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="5" fill="#facc15" />
    </svg>
  )
}

export function Batch2DesignTechie() {
  return (
    <>
      <section id="steam-rise">
        <SectionHeader id="steam-rise" name="<SteamRise>">
          Soft steam curls up from a hot product. It's a few blurred SVG strokes, so it costs almost nothing to run.
        </SectionHeader>
        <div className="mx-auto grid max-w-5xl items-center gap-10 rounded-3xl bg-[#5a2a10] px-6 py-16 md:grid-cols-2 md:px-12">
          <div>
            <p className="font-serif text-5xl leading-tight text-amber-50">
              Served in brass,
              <br />
              <em className="text-amber-300">as it always was.</em>
            </p>
            <p className="mt-4 text-amber-100/70">Slow-dripped Kenyan AA, frothed and poured the old way.</p>
          </div>
          <div className="grid place-items-center pt-24">
            <SteamRise originY={20}>
              <BrassCup />
            </SteamRise>
          </div>
        </div>
      </section>

      <section id="room-tour">
        <SectionHeader id="room-tour" name="<RoomTour>">
          Walk the house room by room. The minimap in the corner shows where you are, so tap its dots or use the
          arrows.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <RoomTour
            rooms={ROOMS}
            planViewBox="0 0 260 220"
            plan={
              <g fill="none" stroke="currentColor" strokeWidth="4">
                <rect x="10" y="10" width="240" height="200" />
                <path d="M130 10 V90 M130 130 V210 M10 110 H100 M160 110 H250" />
              </g>
            }
          />
        </div>
      </section>

      <section id="burst-stage">
        <SectionHeader id="burst-stage" name="<BurstStage>">
          Popcorn bursts out when the bucket scrolls into view. Click the bucket for more.
        </SectionHeader>
        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl bg-neutral-900 px-4 pt-40 pb-12 text-center">
          <BurstStage pieces={[<Kernel key="k" />]} count={28} buttonLabel="Pop more popcorn">
            <Bucket />
          </BurstStage>
          <p className="mt-6 text-2xl font-bold">Movie night, sorted.</p>
        </div>
      </section>

      <section id="helix-field">
        <SectionHeader id="helix-field" name="<HelixField>">
          A glowing, rotating double helix, suited to health, biotech, data and marketing brands.
        </SectionHeader>
        <HelixField className="min-h-[70svh] bg-[#05030f]">
          <div className="mx-auto flex min-h-[70svh] max-w-6xl items-center px-4 md:px-8">
            <div className="max-w-md">
              <p className="text-5xl leading-tight font-bold">
                Reach your <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">target audience</span>
              </p>
              <p className="mt-4 text-white/70">Data-driven campaigns for brands across East Africa.</p>
            </div>
          </div>
        </HelixField>
      </section>

      <section id="scroll-text-reveal">
        <SectionHeader id="scroll-text-reveal" name="<ScrollTextReveal>">
          Scroll slowly: the statement lights up word by word, with small pictures between the words.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-32 md:px-8">
          <ScrollTextReveal
            className="text-4xl leading-tight font-medium md:text-6xl"
            content={[
              'Every fragrance captures a little',
              { node: <Leaf />, alt: 'leaf' },
              'piece of nature,',
              { node: <Flower />, alt: 'flower' },
              'blended by hand in Limuru and made',
              { node: <Droplet />, alt: 'drop of oil' },
              'to stay with you.',
            ]}
          />
        </div>
      </section>

      <section id="full-bleed-slider">
        <SectionHeader id="full-bleed-slider" name="<FullBleedSlider>">
          Edge-to-edge photos with a slow zoom. It pauses on hover and when off screen, and has its own pause button.
        </SectionHeader>
        <FullBleedSlider
          label="Mbao Interiors projects"
          slides={[
            { id: '1', image: '/demo/room/marble.svg', alt: 'Marble living room', title: 'Where every room feels like home.', subtitle: 'Lavington residence' },
            { id: '2', image: '/demo/room/walnut.svg', alt: 'Walnut study', title: 'Warm wood, quiet work.', subtitle: 'Runda study' },
            { id: '3', image: '/demo/room/sage.svg', alt: 'Sage bedroom', title: 'Calm, by design.', subtitle: 'Karen guest suite' },
            { id: '4', image: '/demo/room/terracotta.svg', alt: 'Terracotta dining room', title: 'Made for long dinners.', subtitle: 'Kilifi beach house' },
          ]}
        />
      </section>

      <section id="rotating-badge">
        <SectionHeader id="rotating-badge" name="<RotatingBadge>">
          A circular sticker with text that turns slowly, and faster while you scroll.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <div className="relative grid items-center gap-10 overflow-hidden rounded-3xl bg-gradient-to-br from-sky-50 to-sky-200 p-10 text-sky-950 md:grid-cols-2">
            <div>
              <p className="text-6xl leading-none font-black tracking-tight">
                Naturally
                <br />
                <span className="text-sky-600 italic">good.</span>
              </p>
              <p className="mt-4 max-w-sm text-sky-900/70">Fresh coconut milk from the Kenyan coast, bottled the same day.</p>
            </div>
            <div className="relative mx-auto">
              <MilkBottle />
              <RotatingBadge text="100% natural • no additives • coast fresh • " size={130} background="#0369a1" color="#ffffff" className="absolute -top-4 -right-10 shadow-xl">
                <span className="text-2xl font-black text-white">100%</span>
              </RotatingBadge>
            </div>
          </div>
        </div>
      </section>

      <section id="product-fan">
        <SectionHeader id="product-fan" name="<ProductFan>">
          The range fanned out like a hand of cards. Pick a pack to bring it forward.
        </SectionHeader>
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-b from-amber-50 to-lime-100 px-4 py-12 text-neutral-900 md:px-8">
          <ProductFan
            label="Shamba superfood powders"
            items={[
              { id: 'baobab', name: 'Baobab', image: '/demo/packs/baobab.svg', price: 'KES 700', description: 'Vitamin C from Kilifi baobab fruit.' },
              { id: 'hibiscus', name: 'Hibiscus', image: '/demo/packs/hibiscus.svg', price: 'KES 590', description: 'Tart, deep red, makes great iced tea.' },
              { id: 'moringa', name: 'Moringa', image: '/demo/packs/moringa.svg', price: 'KES 650', description: 'Everyday greens, sun-dried.' },
              { id: 'amaranth', name: 'Amaranth', image: '/demo/packs/amaranth.svg', price: 'KES 610', description: 'Protein-rich, nutty flavour.' },
              { id: 'turmeric', name: 'Turmeric', image: '/demo/packs/turmeric.svg', price: 'KES 520', description: 'Stone-ground, bright and earthy.' },
            ]}
          />
        </div>
      </section>

      <section id="arc-gallery">
        <SectionHeader id="arc-gallery" name="<ArcGallery>">
          Portfolio cards on a curved arc. Drag to spin, use the arrows, or tab through the projects.
        </SectionHeader>
        <div className="bg-[linear-gradient(to_bottom,#0a0a0a,#1e1b4b_70%,#7c3aed)] pt-6 pb-16">
          <p className="text-center text-sm tracking-[0.5em] text-white/60 uppercase">Work</p>
          <ArcGallery items={PROJECTS} label="Selected work" />
        </div>
      </section>

      <section id="project-wall">
        <SectionHeader id="project-wall" name="<ProjectWall>">
          A tilted wall of projects drifting in opposite directions. Hover a column to pause it.
        </SectionHeader>
        <ProjectWall items={[...PROJECTS, ...PROJECTS.map((p) => ({ ...p, id: `${p.id}b` }))]} label="Project showcase" className="bg-black">
          <div className="rounded-3xl bg-black/60 px-8 py-6 backdrop-blur">
            <p className="text-4xl font-black md:text-6xl">
              Want a site <span className="text-lime-400">like these?</span>
            </p>
            <a href="#sticky-cta" className="mt-5 inline-block rounded-full bg-lime-400 px-6 py-3 font-semibold text-black">
              Start a project
            </a>
          </div>
        </ProjectWall>
      </section>
    </>
  )
}
