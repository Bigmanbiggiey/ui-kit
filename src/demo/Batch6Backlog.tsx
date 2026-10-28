import {
  ExploreCanvas,
  ImageTube,
  KoiPond,
  LiquidBackground,
  MotionOrb,
  NotesPyramid,
  PlanetHero,
  ProximityText,
  ScanReveal,
  ShaderReveal,
  whatsappHref,
  type CanvasItem,
} from '../kit'
import { SectionHeader } from './layout'

const PROJECTS = [
  { src: '/demo/room/marble.svg', title: 'Marble suite', tag: 'Interiors' },
  { src: '/demo/after.svg', title: 'Tamu Grill site', tag: 'Web' },
  { src: '/demo/product-poster.svg', title: 'Kahawa cold brew', tag: 'Packaging' },
  { src: '/demo/rail/kitenge-shirt.svg', title: 'Kitenge drop', tag: 'E-commerce' },
  { src: '/demo/room/walnut.svg', title: 'Walnut study', tag: 'Interiors' },
  { src: '/demo/caramel-poster.svg', title: 'Caramel pour', tag: 'Film' },
  { src: '/demo/phone-app.svg', title: 'Soko app', tag: 'Mobile' },
  { src: '/demo/car-side.svg', title: 'Glossworks', tag: 'Web' },
  { src: '/demo/room/terracotta.svg', title: 'Terracotta loft', tag: 'Interiors' },
  { src: '/demo/plant.svg', title: 'Tend plant app', tag: 'Mobile' },
  { src: '/demo/rail/sage-dress.svg', title: 'Sage dress', tag: 'E-commerce' },
  { src: '/demo/room/sage.svg', title: 'Sage bedroom', tag: 'Interiors' },
]

// Scatter the projects over a 2400×1600 board in a loose grid with jitter.
const CANVAS_ITEMS: CanvasItem[] = PROJECTS.map((p, i) => ({
  id: p.title,
  x: 320 + (i % 4) * 560 + ((i * 97) % 120) - 60,
  y: 280 + Math.floor(i / 4) * 520 + ((i * 53) % 140) - 70,
  width: 300,
  content: (
    <a href="#explore-canvas" className="block rounded-2xl bg-white p-2 text-neutral-900 shadow-2xl transition-transform hover:-rotate-1 focus-visible:outline-4 focus-visible:outline-emerald-400" style={{ rotate: `${((i * 13) % 9) - 4}deg` }}>
      <img src={p.src} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" draggable={false} />
      <span className="flex items-baseline justify-between px-1 pt-2">
        <span className="font-semibold">{p.title}</span>
        <span className="text-xs opacity-60">{p.tag}</span>
      </span>
    </a>
  ),
}))

const TUBE_IMAGES = [...PROJECTS, ...PROJECTS, ...PROJECTS].slice(0, 32).map((p) => ({ src: p.src }))

export function Batch6Backlog() {
  return (
    <>
      <section id="explore-canvas">
        <SectionHeader id="explore-canvas" name="<ExploreCanvas>">
          A portfolio you explore like a map. Drag the board (it coasts a little), use the arrow keys, or Tab through
          the cards and it glides to each one. On phones, “Explore the map” opens it full screen so it never fights
          page scrolling.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <ExploreCanvas
            items={CANVAS_ITEMS}
            label="Map of Nyumba Studio projects"
            worldClassName="bg-[#efe9dc] bg-[radial-gradient(#0002_1.5px,transparent_1.5px)] [background-size:28px_28px]"
          />
        </div>
      </section>

      <section id="proximity-text">
        <SectionHeader id="proximity-text" name="<ProximityText>">
          Move your pointer across the words: letters swell heavier and wider as you get close. It's one variable font
          (Roboto Flex), not a font file per weight.
        </SectionHeader>
        <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
          <ProximityText as="h3" text="Type that leans in when you do." className="text-[11vw] leading-[0.95] tracking-tight text-amber-100 md:text-[7.5vw]" />
        </div>
      </section>

      <section id="image-tube">
        <SectionHeader id="image-tube" name="<ImageTube>">
          Scroll to fly through a tunnel lined with work. It's CSS 3D, not WebGL, so it costs about what a gallery
          costs.
        </SectionHeader>
        <ImageTube images={TUBE_IMAGES} className="bg-black">
          <p className="text-4xl font-black tracking-tight drop-shadow-[0_2px_12px_#000] md:text-7xl">
            Ten years.
            <br />
            <span className="text-emerald-400">400 projects.</span>
          </p>
        </ImageTube>
      </section>

      <section id="shader-reveal">
        <SectionHeader id="shader-reveal" name="<ShaderReveal>">
          A noisy, glowing edge burns one image into another. Hover (or tab to) the left one; the right one plays when
          it scrolls into view. A 60-line WebGL shader with no three.js; low tier gets a crossfade.
        </SectionHeader>
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-24 md:grid-cols-2 md:px-8">
          <ShaderReveal
            from={{ src: '/demo/before.svg', alt: 'The old Tamu Grill website: cluttered blue links' }}
            to={{ src: '/demo/after.svg', alt: 'The redesigned Tamu Grill website with a bold headline' }}
            className="aspect-[16/9] rounded-2xl"
          />
          <ShaderReveal
            from={{ src: '/demo/room/sage.svg', alt: 'Bedroom with sage limewash' }}
            to={{ src: '/demo/room/terracotta.svg', alt: 'The same bedroom in terracotta plaster' }}
            trigger="view"
            edge="#ff6a3d"
            duration={2}
            className="aspect-[4/3] rounded-2xl"
          />
        </div>
      </section>

      <section id="liquid-background">
        <SectionHeader id="liquid-background" name="<LiquidBackground>">
          A slowly folding liquid-chrome background that leans away from your pointer. It's drawn at a third to half
          resolution and pauses off screen; low tier gets a matching CSS gradient.
        </SectionHeader>
        <LiquidBackground className="grid min-h-[80svh] place-items-center px-4 text-center">
          <div>
            <p className="text-sm tracking-[0.3em] text-fuchsia-200/80 uppercase">Usiku · Nairobi</p>
            <p className="mt-3 text-6xl font-black tracking-tight md:text-8xl">After dark.</p>
            <a href="#sticky-cta" className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-semibold text-black">
              Book a table
            </a>
          </div>
        </LiquidBackground>
        <div className="mt-6 grid gap-6 px-4 md:grid-cols-2 md:px-8">
          <LiquidBackground colors={['#06231d', '#0f766e', '#a7f3d0']} look="silk" className="grid h-64 place-items-center rounded-3xl">
            <p className="text-2xl font-semibold">look="silk"</p>
          </LiquidBackground>
          <LiquidBackground colors={['#1c1003', '#b45309', '#fde68a']} className="grid h-64 place-items-center rounded-3xl">
            <p className="text-2xl font-semibold">Gold chrome</p>
          </LiquidBackground>
        </div>
      </section>

      <section id="planet-hero">
        <SectionHeader id="planet-hero" name="<PlanetHero>">
          A tiny low-poly planet: drag it sideways to spin it (vertical swipes still scroll), or pick a place and it
          turns to face you. The place list works without the 3D.
        </SectionHeader>
        <PlanetHero
          label="Where our coffee comes from"
          className="bg-[#0b1020] text-white"
          fallback={<img src="/demo/planet.svg" alt="" className="h-full w-full object-contain" />}
          markers={[
            { id: 'nyeri', label: 'Nyeri, Kenya', lat: -0.42, lng: 36.95, detail: 'AA grade, blackcurrant and grapefruit. Our house roast.' },
            { id: 'sidamo', label: 'Sidamo, Ethiopia', lat: 6.73, lng: 38.47, detail: 'Washed heirloom, jasmine and lemon tea.', color: '#f59e0b' },
            { id: 'huila', label: 'Huila, Colombia', lat: 2.53, lng: -75.53, detail: 'Caramel and red apple. Great as cold brew.', color: '#22d3ee' },
            { id: 'sumatra', label: 'Sumatra, Indonesia', lat: 3.6, lng: 98.67, detail: 'Earthy and heavy-bodied, for the espresso blend.', color: '#a78bfa' },
          ]}
        >
          <p className="text-sm tracking-widest text-amber-300 uppercase">Kahawa Roasters</p>
          <p className="mt-2 text-5xl leading-none font-black tracking-tight md:text-6xl">Four farms. One cup.</p>
        </PlanetHero>
      </section>

      <section id="notes-pyramid">
        <SectionHeader id="notes-pyramid" name="<NotesPyramid>">
          A layered breakdown you tap through: fragrance notes here, but it works for coffee tasting notes, a skincare
          routine or a syllabus. The bars show how the layers wear through the day.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <NotesPyramid
            label="Notes in Usiku Eau de Parfum"
            tiers={[
              { id: 'top', label: 'Top', lasts: 'First 15 minutes', hours: 0.5, notes: ['Bergamot', 'Pink pepper', 'Passion fruit'], color: '#fcd34d' },
              { id: 'heart', label: 'Heart', lasts: '30 min to 4 hours', hours: 4, notes: ['Jasmine', 'Rose', 'Hibiscus'], color: '#f472b6' },
              { id: 'base', label: 'Base', lasts: '4 hours and beyond', hours: 9, notes: ['Sandalwood', 'Vanilla', 'Amber', 'Musk'], color: '#b45309' },
            ]}
          />
        </div>
      </section>

      <section id="scan-reveal">
        <SectionHeader id="scan-reveal" name="<ScanReveal>">
          The scan-to-identify moment: brackets frame the plant, a light sweeps it, problem spots pop in and the answer
          slides up. It plays when it scrolls into view; “Scan again” replays it.
        </SectionHeader>
        <div className="mx-auto max-w-sm px-4 pb-24">
          <ScanReveal
            image={{ src: '/demo/plant.svg', alt: 'A potted monstera plant with one yellowing leaf' }}
            points={[
              { x: 82, y: 50 },
              { x: 22, y: 30 },
              { x: 50, y: 18 },
            ]}
            result={
              <div>
                <p className="text-xs tracking-widest text-emerald-700 uppercase">Monstera deliciosa · 96% match</p>
                <p className="mt-1 text-xl font-bold">One leaf is yellowing</p>
                <p className="mt-1 text-sm text-neutral-600">Likely overwatering. Skip this week's water and move it out of direct sun.</p>
              </div>
            }
          />
        </div>
      </section>

      <section id="koi-pond">
        <SectionHeader id="koi-pond" name="<KoiPond>">
          Koi swim on their own and come to follow your cursor. Click or tap the water and they dart toward the ripple.
          It's a 2D canvas with no 3D model, so it runs on any phone.
        </SectionHeader>
        <KoiPond label="Three koi swimming in a dark green pond" className="grid min-h-[75svh] place-items-center text-center">
          <div className="pointer-events-none px-4">
            <p className="text-sm tracking-[0.3em] text-emerald-100/70 uppercase">Maji Spa · Karen</p>
            <p className="mt-3 font-serif text-5xl text-white md:text-7xl">Slow down.</p>
            <a href={whatsappHref('0712 345 678', 'Hi Maji Spa, I would like to book a massage.')} className="pointer-events-auto mt-8 inline-block rounded-full bg-white/90 px-6 py-3 font-semibold text-emerald-950">
              Book a treatment
            </a>
          </div>
        </KoiPond>
      </section>

      <section id="motion-orb">
        <SectionHeader id="motion-orb" name="<MotionOrb>">
          The orb follows your pointer and inverts the headline where they cross. Press “Control it with your hand” to
          drive it from your camera: it's motion detection on a 64×48 greyscale frame on your device, and nothing is
          shown, stored or sent.
        </SectionHeader>
        <MotionOrb className="bg-white text-black">
          <p className="text-[14vw] leading-none font-black tracking-tighter uppercase md:text-[10vw]">Wave hello</p>
        </MotionOrb>
      </section>
    </>
  )
}
