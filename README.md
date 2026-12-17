# Components Kit

Reusable React components for building one "signature moment" per site that stays fast on
low-end phones. There are **85 style components** in 84 playground sections: 16 from each of
two designers studied on Instagram (@w.wearebrand and @design.techie), 25 from the wider design
community (Magic UI, Motion Primitives, React Bits, Fancy Components, Cuberto, OFF+BRAND, Codrops),
13 from four builder accounts (@ose.builds, @hamzahbuilds, @thecreativedudes, @thechriscordero),
10 big-swing pieces from the research backlog, 5 logo-design storytelling pieces from
@poojasharmadesigns, plus
**2 foundations** that fix the weaknesses their
commenters pointed out: no scroll-jacking, device-aware fallbacks, and a call to action that
is always one tap away.

Stack: React 19 · TypeScript · Tailwind 4 · Vite. Only `Product3DHero`, `RouteGlobe` and `PlanetHero` need
extra packages (three, @react-three/fiber, @react-three/drei), and all three lazy-load them.

**Contents:** [Quick start](#quick-start) · [Using the kit in a project](#using-the-kit-in-a-project) ·
[Project layout](#project-layout) · [At a glance](#at-a-glance) · [Foundations](#foundations) ·
[Usage by component](#part-1-from-wwearebrand) · [AI search and crawlers](#ai-search-and-crawlers-read-before-shipping) ·
[Contributing](#contributing) · [Testing on real devices](#testing-on-real-devices) · [License](#license)

## Quick start

You need Node 22 or newer and npm.

```bash
git clone https://github.com/Bigmanbiggiey/ui-kit.git
cd ui-kit
npm install
npm run dev          # playground: one numbered section per component
```

Other scripts:

```bash
npm test             # unit tests (Vitest)
npm run lint         # oxlint
npm run typecheck    # tsc only
npm run build        # typecheck + production build
npm run demo:assets  # regenerate the placeholder SVGs in public/demo
```

Append `?tier=low`, `?tier=mid` or `?tier=high` to any playground URL to preview how components
degrade on weaker devices.

## Using the kit in a project

The kit is not published to npm. Copy `src/kit/` into your project (e.g. `src/components/kit/`)
and import from its index:

```tsx
import { PlotMap, StickyCTA, whatsappHref } from '@/components/kit'
```

- Your project needs React 19, TypeScript and Tailwind 4. Tailwind must scan the folder; with the
  Vite plugin, files under `src/` are picked up automatically.
- Install `three`, `@react-three/fiber` and `@react-three/drei` only if you use `Product3DHero`,
  `RouteGlobe` or `PlanetHero`. Every other component has no runtime dependencies beyond React.
- Components are independent, so you can copy a single component folder plus `hooks/` and `lib/`
  if you only need one. The one exception is `BentoGrid`, which also needs `GlowCard/`.
- Look at the matching section in `src/demo/` for a full working example of each component.

## Project layout

```
src/
  kit/            the components; one folder each, exported from kit/index.ts
    hooks/        useDeviceTier, useScrollProgress, useInView
    lib/          shared helpers (WhatsApp links, geo maths, WebGL setup)
  demo/           the playground; one file per batch, sections listed in sections.ts
public/demo/      placeholder images used by the playground
scripts/          generate-demo-assets.mjs
CREDITS.md        where each idea came from, and the licence of each source
```

## At a glance

Numbers match the playground. Batch 2 components are marked ★.

### @w.wearebrand: immersive, scroll-driven pieces

| # | Component | What it is | Low-tier version |
|---|---|---|---|
| 01 | `ScrollSequence` | Image sequence scrubbed by scroll ("exploding burger") | Single still |
| 02 | `Product3DHero` | One interactive 3D product (can, truck, crane) | Poster image |
| 03 | `RouteGlobe` | Dotted globe with routes ("Every leg of the journey") | Flat SVG `RouteMap` |
| 04 | `ConstellationField` | Drifting points that reach toward the pointer | One still frame |
| 05 | `ProductRail` | Products hanging on a shop rail | Same, without motion |
| 06 | `KineticHeadline` | Huge type that rises in and drifts on scroll | Plain text |
| 07 ★ | `VirtualAisle` | Walk down a shop aisle by scrolling (CSS 3D) | Product grid |
| 08 ★ | `CinematicVideoHero` | Full-bleed looping clip (caramel pour, kitchen) with pause button | Poster image |
| 09 ★ | `BuildingExplorer` | Isometric building; pick a floor to see units and price | Same, without slide |
| 10 ★ | `SeatPicker` | Cinema/event seat map with live total and checkout | Flat map |
| 11 ★ | `BlueprintReveal` | Glowing floor plan that draws itself on scroll | Finished plan* |
| 12 ★ | `SignatureDraw` | Hand-lettered logo that writes itself | Drawn instantly* |
| 13 ★ | `SpecCallouts` | Product with leader lines to its features | Numbered list on phones |
| 14 ★ | `TestimonialTunnel` | Client quotes flying past in 3D as you scroll | Grid of quotes* |
| 15 ★ | `Coverflow` | Angled card carousel (boarding passes) | Same |
| 16 ★ | `PlayableHero` | Mini golf putt that unlocks a reward | Skip button always there |

### @design.techie: storytelling and “try before you buy” for local businesses

| # | Component | What it is | Low-tier version |
|---|---|---|---|
| 17 | `ProcessTimeline` | Numbered "seed to bottle" story | Static list |
| 18 | `BeforeAfter` | Drag-to-compare redesign slider | Same |
| 19 | `DeviceMockup` | Laptop/phone frames with auto-scrolling screenshots | No auto-scroll |
| 20 | `PlotMap` | Real-estate plots by availability, with an enquiry button | Flat (no tilt) |
| 21 | `ProductConfigurator` | "Try before you buy" finish/colour switcher | Same, no fade |
| 22 | `ParallaxStage` | Product with floating ingredients at different depths | Still layout |
| 23 ★ | `SteamRise` | Steam curling up from a hot drink | Faint still wisps* |
| 24 ★ | `RoomTour` | Room-by-room house tour with a floor-plan minimap | Same |
| 25 ★ | `BurstStage` | Popcorn/confetti bursting out of a product | A few still pieces* |
| 26 ★ | `HelixField` | Glowing rotating DNA helix of particles | One still frame |
| 27 ★ | `ScrollTextReveal` | Statement that lights up word by word, with inline pictures | Fully lit* |
| 28 ★ | `FullBleedSlider` | Edge-to-edge photo slider with slow zoom and serif captions | No auto-play* |
| 29 ★ | `RotatingBadge` | Circular "100% natural" sticker with turning text | Still* |
| 30 ★ | `ProductFan` | Product range fanned out like a hand of cards | Same |
| 31 ★ | `ArcGallery` | Portfolio cards on a curved arc you spin | Sideways-scrolling row |
| 32 ★ | `ProjectWall` | Tilted wall of projects drifting in opposite directions | Still wall* |

\* These switch on `prefers-reduced-motion` rather than the device tier, because they are cheap
to run but are motion that some users find uncomfortable.

### Wider design community (batch 3, ◆) — see [CREDITS.md](CREDITS.md)

| # | Component | What it is | Inspired by | Reduced-motion version |
|---|---|---|---|---|
| 33 | `LogoMarquee` | Endless client-logo strip with pause button | Magic UI, Motion Primitives | Wrapped row |
| 34 | `BentoGrid` | Mixed-size feature tiles with spotlight | Magic UI | Same |
| 35 | `GlowCard` | Pointer spotlight + light running round the border | Magic UI, Motion Primitives | No beam |
| 36 | `AnimatedBeam` | "How it connects" diagram with travelling pulses | Magic UI | Still wires |
| 37 | `OrbitingIcons` | Integration logos orbiting the product | Magic UI | Still rings |
| 38 | `NumberTicker` | Stats count up on view | Magic UI, Motion Primitives | Final number |
| 39 | `TextScramble` | Text decodes from random characters | Magic UI, Motion Primitives, Fancy | Plain text |
| 40 | `WordRotate` | One headline word cycles | Magic UI, Motion Primitives | First word |
| 41 | `ScrollVelocityText` | Giant rows drift faster with scroll speed | Magic UI | Still rows |
| 42 | `MagneticButton` | CTA leans toward the pointer | Motion Primitives, Cuberto | Still |
| 43 | `CustomCursor` | Follower dot that grows into "View"/"Play" | Cuberto | Off |
| 44 | `CursorReveal` | Pointer blob uncovers a second image | OFF+BRAND (Lando Norris, SOTY 2025) | Base image only |
| 45 | `ImageTrail` | Photos spill along the pointer path | Fancy Components | Off (also on touch/low tier) |
| 46 | `TiltCard` | 3D tilt with holographic glare | React Bits, Motion Primitives | Flat |
| 47 | `Dock` | macOS-style magnifying dock nav | Magic UI, Motion Primitives | Plain nav |
| 48 | `LiveActivityFeed` | New orders/bookings slide in on top | Magic UI | Static list |
| 49 | `StackingCards` | Cards pile up on scroll (sticky) | Fancy Components, Codrops | No shrink |
| 50 | `HorizontalGallery` | Vertical scroll moves a pinned row sideways | Codrops | Swipeable row |
| 51 | `ExpandGallery` | Thumbnail morphs to full screen (View Transitions) | Codrops, Motion Primitives | Instant swap |
| 52 | `StickyFooterReveal` | Page lifts away to uncover the footer | Fancy Components | Same (no motion) |
| 53 ✚ | `TextOnPath` | Text on a curve: ribbon, arc, stamp; static, looping or scroll-driven | Fancy Components | Static |
| 54 ✚ | `GooeyActions` | Button that melts into WhatsApp / Call / M-Pesa bubbles | Fancy Components | No goo |
| 55 ✚ | `PixelReveal` | Image sharpens from chunky pixels (on view or hover) | Fancy Components | Sharp image |
| 56 ✚ | `GravityTags` | Tags fall, pile up, can be grabbed and thrown | Fancy Components | Wrapped list (also low tier) |
| 57 ✚ | `SoundProvider` + `useUiSound` | Opt-in synthesized UI sounds, off by default | Awwwards 2026 trend | n/a (user choice) |

✚ = batch 4 (backlog picks).

### Builders (batch 5): product storytelling, service booking, AI-app details

| # | Component | What it is | Seen at | Low-tier version |
|---|---|---|---|---|
| 58 | `OrbitHero` | Headline in the middle, work photos floating around it | @ose.builds | Still photos |
| 59 | `SplitHero` | Headline breaks open around the product; parts on scroll | @ose.builds | Static split |
| 60 | `HotspotPicker` | Tap an area of a picture (face, car, room) to see its services and prices | @ose.builds (med spa) | Same (no motion needed) |
| 61 | `DotMatrixNumber` + `TickMeter` | LED dot-matrix numbers; tick-mark meter | @ose.builds (Kept) | No light-up |
| 62 | `DotWave` | Dot-matrix voice wave, optional opt-in mic | @ose.builds (Kept) | Still frame, no mic |
| 63 | `FlutedGlass` | Reeded-glass backdrop over glowing colour | @ose.builds (Kept) | Ribs without blur |
| 64 | `ExplodedView` | Product builds itself, then explodes layer by layer on scroll (CSS 3D) | @ose.builds (BILLET, KALIBR) | Exploded diagram, still |
| 65 | `SkyScroll` | Sky glides from night to morning, one feature line per step | @ose.builds (QuizWhiz) | One section per step |
| 66 | `CodeInput` | One-time code boxes (one real input), 3-tries lockout, WebOTP | @thecreativedudes (QR table ordering) | Same |
| 67 | `MessageFlood` | Unanswered messages pile up, a sweep clears them, resolution appears | @hamzahbuilds | Final state |
| 68 | `InstantQuote` | Vehicle × package × add-ons → live price → WhatsApp booking | @hamzahbuilds (detailing) | Same |
| 69 | `AgentStatus` | AI status orb per state: thinking, searching, listening, working, done, error | @thechriscordero (orb packs) | Still orb |

### Research backlog (batch 6): big-swing pieces, one per site at most

| # | Component | What it is | Seen at | Low-tier version |
|---|---|---|---|---|
| 70 | `ExploreCanvas` | Portfolio as a draggable map; arrow keys, Tab glides to cards; full screen on phones | Awwwards 2026 trend | Same (drag is cheap) |
| 71 | `ProximityText` | Letters swell as the pointer nears (variable-font axes) | Fancy Components | Resting weight |
| 72 | `ImageTube` | Fly through a tunnel of images on scroll (CSS 3D, no WebGL) | Codrops 2026 | Image grid |
| 73 | `ShaderReveal` | Noisy glowing-edge burn from one image to another (raw WebGL) | Codrops shader galleries | Crossfade |
| 74 | `LiquidBackground` | Folding liquid-chrome / silk shader background | React Bits | CSS gradient |
| 75 | `PlanetHero` | Tiny low-poly planet; drag to spin, pick a place and it turns to face you (three.js, lazy) | "Messenger", Awwwards DSOTY 2025 | Poster + place list |
| 76 | `NotesPyramid` | Layered breakdown (fragrance notes, tasting notes, routines) with wear timeline | @ose.builds (Sillage) | Same |
| 77 | `ScanReveal` | Scan-to-identify moment: brackets, sweep, spots, answer card | @ose.builds (Tend) | Answer shown |
| 78 | `KoiPond` | Koi that swim, follow the cursor and dart to taps (2D canvas) | @ose.builds (3D koi) | Still frame |
| 79 | `MotionOrb` | Orb follows the pointer, or your hand via opt-in on-device camera motion | @ose.builds (hand-controlled site) | Still orb, no camera |

### Logo design (batch 7): from @poojasharmadesigns

| # | Component | What it is | Seen at | Low-tier version |
|---|---|---|---|---|
| 80 | `TraceReveal` | Object photo → marker trace → vector selection box → filled logo with the brand name | Object-to-logo reels | Same (CSS only); reduced motion shows the mark |
| 81 | `LogoEquation` | "K + bean + cup =" concept card; each ingredient circled in turn, then the mark | "Letter + object" concept reels | Same; reduced motion shows it all |
| 82 | `ObjectLetters` | Wordmark with objects standing in for letters; optional hover/focus reveal | Letter-from-object concepts | Same |
| 83 | `MockupStage` | One logo cycling through tote, apron, shop sign, pouch and cup (flat SVG, no photos) | Mockup endings of every reel | Tabs only, no autoplay with reduced motion |
| 84 | `LogoChallenge` | Logo-a-day grid with progress, the idea per day, and a "request the next one" slot | "100 days 100 logos" and request series | Same |

### Foundations

| # | Component | What it is |
|---|---|---|
| 85 | `StickyCTA` | WhatsApp / M-Pesa / booking bar |
| 86 | `useDeviceTier` | Decides low / mid / high for everything above |

## Foundations

### `useDeviceTier()`
Returns `'low' | 'mid' | 'high'` from WebGL support, GPU name, RAM, CPU threads, connection
type, data saver and reduced-motion settings.

| Tier | Typical device | What components do |
|---|---|---|
| high | Dedicated GPU, 8+ GB | Full 3D at up to 2x pixel density |
| mid | Intel UHD laptop, 4 GB phone, 3G | 3D at 1x, no antialiasing, fewer particles |
| low | 2 GB phone, 2G, data saver, reduced motion, no WebGL | Still images only; three.js never downloads |

Also exports `usePrefersReducedMotion()`, `getTierSignals()` (for debugging) and the pure
`classifyTier()`.

### `<StickyCTA>`
Appears after `showAfter` pixels of scrolling. It is a full-width bar on phones and a floating
pill on desktop, and it hides while `hideWhileVisible` (your contact section) is on screen.

```tsx
<StickyCTA
  hideWhileVisible={contactRef}
  actions={[
    { label: 'Order on WhatsApp', href: whatsappHref('0712 345 678', 'Hi, I want to order') },
    { label: 'Pay with M-Pesa', variant: 'secondary', onClick: startStkPush },
  ]}
/>
```

`whatsappHref()` and `normalizeKenyanPhone()` turn `07…`, `01…` and `+254…` numbers into the
`2547…` format that WhatsApp and Daraja expect.

### Shared hooks
- `useScrollProgress(ref, cb, { mode })`: 0..1 progress through a section using native scroll.
  Modes: `sticky` (pinned stages), `pass` (normal content, from mid-screen), `reveal` (starts as
  the element enters, finishes while it is still in view).
- `useInView(ref, rootMargin)`: whether an element is on screen.

## Part 1: from @w.wearebrand

### 01 `<ScrollSequence>`
```tsx
<ScrollSequence
  frameCount={90}
  frameUrl={(i) => `/burger/${String(i + 1).padStart(3, '0')}.webp`}
  alt="Burger layers separating"
>
  <h2 style={{ opacity: 'calc(1 - var(--progress) * 3)' }}>Built layer by layer</h2>
</ScrollSequence>
```
- Render 60–120 frames from Blender at about 1600px wide as WebP at quality 70–80, under 3 MB total.
- Overlays animate from the `--progress` CSS variable (0..1), with no React re-renders.

### 02 `<Product3DHero>`
```tsx
<Product3DHero
  modelUrl="/models/can.glb"
  fallback={<img src="/can-poster.webp" alt="" className="h-full w-full object-cover" />}
  stageClassName="absolute inset-y-0 right-0 w-1/2"
>
  {/* headline + CTA */}
</Product3DHero>
```
Without `modelUrl` it shows a placeholder can. Export `.glb` files with Draco compression;
`dracoDecoderPath` lets you self-host the decoder.

### 03 `<RouteGlobe>`
```tsx
<RouteGlobe
  cities={[{ name: 'Nairobi', lat: -1.29, lng: 36.82 }, { name: 'Dubai', lat: 25.2, lng: 55.27 }]}
  routes={[{ from: 'Nairobi', to: 'Dubai' }]}
  focus="Nairobi"
  label="Routes from Nairobi to Dubai"
/>
```
Use it for logistics, cargo, travel and export brands. `<RouteMap>` (the flat SVG fallback) can
also be used on its own.

### 04 `<ConstellationField>`
```tsx
<ConstellationField color="#bae6fd" className="min-h-[70svh] bg-blue-700">
  {/* collage art / headline */}
</ConstellationField>
```
A 2D canvas: up to 160 points on high tier and 90 on mid. It only animates while on screen.

### 05 `<ProductRail>`
```tsx
<ProductRail label="New season" items={[{ id: 'tee', name: 'Linen tee', price: 'KES 1,800', image: '/tee.png' }]} onSelect={openProduct} />
```
Use cut-out product images (transparent PNG/WebP). Items are real buttons, so it is keyboard
accessible.

### 06 `<KineticHeadline>`
```tsx
<KineticHeadline lines={['Every leg', 'of the journey']} highlight={['journey']} className="text-[9vw]" />
```
`drift={0}` turns off the sideways scroll movement.

## Part 2: from @design.techie

### 17 `<ProcessTimeline>`
```tsx
<ProcessTimeline steps={[{ title: 'Order placed', description: 'Pay with M-Pesa' }, { title: 'Delivered' }]} />
```

### 18 `<BeforeAfter>`
```tsx
<BeforeAfter before={{ src: '/old.webp', alt: 'Old site' }} after={{ src: '/new.webp', alt: 'New site' }} />
```
Built on a native range input, so mouse, touch, keyboard and screen readers all work.

### 19 `<DeviceMockup>`
```tsx
<DeviceMockup device="laptop" src="/case/full-page.webp" alt="Client site" autoScroll />
<DeviceMockup device="phone" src="/case/mobile.webp" alt="Mobile version" autoScroll />
```
Use full-page screenshots, e.g. from Chrome DevTools → "Capture full size screenshot". You can
pass `children` instead of `src` to show a live component.

### 20 `<PlotMap>`
```tsx
<PlotMap
  plots={plots} // { id, label, points: 'x,y x,y …', status: 'available' | 'reserved' | 'sold', size, price }
  enquireHref={(p) => whatsappHref(agentPhone, `Is plot ${p.label} available?`)}
  backdrop={<>{/* roads, trees, gate as SVG */}</>}
/>
```
Trace plot polygons over the surveyor's map in Figma and copy the points, or use
`gridPlots(rows, cols, …)` for simple layouts. It is SVG with a CSS tilt, so it is light enough
for any phone.

### 21 `<ProductConfigurator>`
```tsx
<ProductConfigurator
  title="Wall finish"
  variants={[{ id: 'marble', label: 'Statuario marble', image: '/room-marble.webp', alt: '…', swatch: '#eee', price: 'KES 14,500 / m²' }]}
/>
```
Render every option from the same camera angle in Blender. It works for wall finishes, lamp
lighting on/off, fabrics and car colours.

### 22 `<ParallaxStage>`
```tsx
<ParallaxStage layers={[{ content: <img src="/coconut.png" alt="" />, x: 20, y: 70, depth: 0.6, size: '10rem' }]}>
  <img src="/bottle.png" alt="Coconut milk" />
</ParallaxStage>
```
`depth` sets how far a layer moves (negative values move the opposite way, so the layer reads
as behind the product). A little `blur` on near layers adds depth cheaply.

## Batch 2: quick usage

```tsx
// @w.wearebrand
<VirtualAisle label="Pantry aisle" items={[{ id: 'unga', name: 'Unga', price: 'KES 210', image: '/unga.png' }]} />
<CinematicVideoHero poster="/pour.jpg" sources={[{ src: '/pour.webm', type: 'video/webm' }, { src: '/pour.mp4', type: 'video/mp4' }]}>…</CinematicVideoHero>
<BuildingExplorer floors={[{ id: '1', label: 'Level 1', available: 3, total: 8, price: 'From KES 6M' }]} enquireHref={(f) => whatsappHref(phone, `About ${f.label}`)} />
<SeatPicker rows={[{ label: 'A', seats: 14, tier: 'standard' }]} prices={{ standard: 650, vip: 1200 }} taken={['A3']} onCheckout={startStkPush} />
<BlueprintReveal paths={['M40 40 H760 V460 H40 Z' /* , … */]} viewBox="0 0 800 500" label="3-bedroom floor plan" />
<SignatureDraw paths={logoStrokes} viewBox="0 0 400 160" label="Jambo Burgers" />
<SpecCallouts image="/can.png" alt="Soda can" callouts={[{ x: 40, y: 30, side: 'left', title: 'Zero sugar' }]} />
<TestimonialTunnel testimonials={[{ quote: '…', name: 'Wanjiku M.', role: 'Founder' }]}><h2>What clients say</h2></TestimonialTunnel>
<Coverflow label="Tickets" items={tickets} itemLabel={(t) => t.name} renderItem={(t) => <Ticket {...t} />} />
<PlayableHero reward={<Code>KAREN10</Code>} onWin={trackWin}><h2>Sink it to win</h2></PlayableHero>

// @design.techie
<SteamRise><img src="/cup.png" alt="Filter coffee" /></SteamRise>
<RoomTour rooms={[{ id: 'living', label: 'Living room', image: '/living.jpg', alt: '…', at: { x: 70, y: 60 } }]} plan={<path d="…" />} planViewBox="0 0 260 220" />
<BurstStage pieces={[<img src="/kernel.png" alt="" />]}><img src="/bucket.png" alt="Popcorn bucket" /></BurstStage>
<HelixField colors={['#22d3ee', '#a855f7']}>…headline…</HelixField>
<ScrollTextReveal content={['Every fragrance captures a little', { node: <img src="/leaf.jpg" alt="" />, alt: 'leaf' }, 'piece of nature']} />
<FullBleedSlider label="Projects" slides={[{ id: '1', image: '/room.jpg', alt: '…', title: 'Where every room feels like home.' }]} />
<RotatingBadge text="100% natural • no additives • " background="#0369a1" color="#fff">100%</RotatingBadge>
<ProductFan label="Range" items={[{ id: 'moringa', name: 'Moringa', image: '/moringa.png', price: 'KES 650' }]} />
<ArcGallery label="Selected work" items={[{ id: '1', title: 'Mama Joy’s', image: '/thumb.jpg', href: '/work/mama-joys' }]} />
<ProjectWall label="Showcase" items={projects}><a href="/contact">Start a project</a></ProjectWall>
```

Notes:
- `SeatPicker` exports `toggleSeat` and `seatTotal`, so the same rules can be checked on the
  server before you charge.
- `PlayableHero` always shows a **Skip game** button, so no visitor is blocked from the reward.
- `CinematicVideoHero` never downloads video on low-tier or data-saver devices. Keep clips short
  (5–15 s), muted, and under 3 MB.
- `VirtualAisle`, `TestimonialTunnel`, `ArcGallery` and `ProjectWall` use CSS 3D, not WebGL, so
  they add no JavaScript libraries.

## Batch 3: quick usage

```tsx
<LogoMarquee label="Clients" items={logos.map((l) => <img src={l.src} alt={l.name} className="h-8" />)} />
<BentoGrid items={[{ id: 'pay', title: 'M-Pesa checkout', span: 'big', visual: <Chart /> }]} />
<GlowCard beam color="#a78bfa">…pricing tier…</GlowCard>
<AnimatedBeam inputs={[web, whatsapp]} hub={store} outputs={[mpesa, sms]} />
<OrbitingIcons label="Works with M-Pesa, WhatsApp…" center={<Logo />} orbits={[{ radius: 90, icons }]} />
<NumberTicker value={1200} suffix="+" />
<TextScramble as="h2" text="SYSTEMS ONLINE" />
<h1>Websites for <WordRotate words={['salons', 'clinics', 'schools']} /></h1>
<ScrollVelocityText rows={['Design that sells', 'Built in Nairobi']} className="text-8xl font-black" />
<MagneticButton href="/contact">Start a project</MagneticButton>
<CustomCursor><img data-cursor="View" … /></CustomCursor>
<CursorReveal base={{ src: '/day.jpg', alt: '…' }} reveal={{ src: '/night.jpg', alt: '…' }} />
<ImageTrail images={photos}><h1>Our work</h1></ImageTrail>
<TiltCard><MembershipCard /></TiltCard>
<Dock label="Quick links" items={[{ id: 'pay', label: 'Pay', icon: <PayIcon />, href: '/pay' }]} />
<LiveActivityFeed label="Recent bookings" items={realBookings} />
<StackingCards cards={services.map((s) => ({ id: s.id, color: s.color, content: <Service {...s} /> }))} />
<HorizontalGallery label="Case studies" panels={cases.map((c) => ({ id: c.id, content: <Case {...c} /> }))} />
<ExpandGallery label="Projects" items={[{ id: '1', src: '/p1.jpg', alt: '…', title: 'Kitchen' }]} />
<StickyFooterReveal footer={<BigFooter />}>…page…</StickyFooterReveal>
```

Notes:
- `LiveActivityFeed` must only show **real** recent activity. Fake social proof can break consumer-protection law.
- `CustomCursor` never hides the system cursor, and `MagneticButton`/`TiltCard`/`ImageTrail` ignore touch, so scrolling on phones is never hijacked.
- `ExpandGallery` uses the View Transitions API (Baseline since Oct 2025) and moves focus to the detail
  heading and back to the thumbnail, as the transition doesn't manage focus itself.

## Batch 4: quick usage

```tsx
<TextOnPath text="Fresh daily · Baked in Nairobi" path="wave" motion="loop" stroke="#f59e0b" />
<TextOnPath text="Tamu Bakery · Since 1987" path="arc" />            {/* presets: wave, arc, smile, circle — or your own path */}
<GooeyActions label="Contact options" actions={[{ label: 'WhatsApp us', href: whatsappHref(phone), icon: <ChatIcon /> }]} />
<PixelReveal src="/drop.jpg" alt="New sneaker drop" trigger="hover" />
<GravityTags label="Services" tags={[{ label: 'Knotless braids', color: '#db2777' }]} />

// Sounds: wrap the app once, put the toggle somewhere visible, then play in handlers.
<SoundProvider><Header><SoundToggle /></Header>…</SoundProvider>
const { play } = useUiSound()
<button onClick={() => { play('success'); submit() }}>Book</button>   // click, tick, pop, whoosh, success, error
```

Notes:
- Sounds are **off until the visitor turns them on**, and the choice is saved per device. Never auto-play.
- `GravityTags` only blocks touch-scrolling on the tags themselves, so phones can still scroll past the box.

## Batch 5: quick usage

```tsx
<OrbitHero photos={[{ src: '/work1.jpg', alt: 'Kitchen fit-out' }, { src: '/work2.jpg' }]}><h1>We build kitchens</h1></OrbitHero>
<SplitHero before="Pay" after="anyone." product={<img src="/phone.png" alt="App on a phone" />}><a href="/start">Get started</a></SplitHero>
<HotspotPicker image={{ src: '/car.jpg', alt: 'Red saloon' }} spots={[{ id: 'paint', label: 'Paint', x: 70, y: 46, items: [{ name: 'Ceramic coating', price: 'KES 45,000' }] }]}
  bookHref={(spot, item) => whatsappHref(phone, `Hi, I'd like ${item.name}`)} />
<InstantQuote title="Get your price" groups={groups} bookHref={(summary) => whatsappHref(phone, summary)} />  // quote maths in quote.ts
<CodeInput label="Table code" length={4} onVerify={(code) => api.checkTable(code)} maxAttempts={3} />
<DotMatrixNumber value="KES 1,240" />   <TickMeter value={8200} max={12000} label="Budget used" />
<DotWave label="Voice wave" allowMic />
<FlutedGlass background={<div className="h-full bg-gradient-to-br from-orange-400 to-fuchsia-600" />}><PhoneMockup /></FlutedGlass>
<MessageFlood label="Unanswered enquiries pile up until replies are automated" messages={['Price?', 'Are you open?']}
  headline="Every lead you don't answer…" resolution={<BookedCard />} />
<ExplodedView label="Keyboard layers" layers={[{ id: 'case', label: 'Case', content: <img src="/case.png" alt="" /> }, …]} />
<SkyScroll steps={[{ time: '2:47 AM', title: 'Exam at 9.', sky: ['#05060f', '#14183a'] }, …]} />
<AgentStatus state={busy ? 'thinking' : 'done'} />
```

Notes:
- `CodeInput` is **one** `<input autocomplete="one-time-code" inputmode="numeric">` drawn as boxes. Never split
  a code over several inputs: it breaks SMS autofill and paste. Always verify codes **on the server** too.
- `DotWave` only asks for the microphone when the visitor taps its button, and processes audio on the device.
- `MessageFlood` is a story device. Don't present the messages as real customer data unless they are.

## Batch 6: quick usage

```tsx
<ExploreCanvas label="Our projects" items={[{ id: 'a', x: 400, y: 300, content: <a href="/work/a">…</a> }]} world={{ w: 2400, h: 1600 }} />
<ProximityText as="h2" text="Type that leans in" from={{ wght: 300 }} to={{ wght: 1000 }} />  // load a variable font first
<ImageTube images={photos}><h2>400 projects</h2></ImageTube>
<ShaderReveal from={{ src: before, alt: 'Old site' }} to={{ src: after, alt: 'New site' }} trigger="hover" />
<LiquidBackground colors={['#0b0b12', '#4c1d95', '#f0abfc']}><Hero /></LiquidBackground>
<PlanetHero label="Branches" fallback={<img src="/planet.png" alt="" />} markers={[{ id: 'nbo', label: 'Nairobi', lat: -1.29, lng: 36.82 }]} />
<NotesPyramid label="Notes" tiers={[{ id: 'top', label: 'Top', notes: ['Bergamot'], color: '#fcd34d', hours: 1 }, …]} />
<ScanReveal image={{ src: '/plant.jpg', alt: 'Monstera' }} points={[{ x: 80, y: 50 }]} result={<Diagnosis />} />
<KoiPond label="Koi in a pond"><Hero /></KoiPond>
<MotionOrb><h2>Wave hello</h2></MotionOrb>
```

Notes:
- **One big-swing piece per page.** These are the heaviest in the kit; pair one with plain sections.
- `ShaderReveal` images must be same-origin or CORS-enabled (WebGL can't read other sites' images otherwise).
- `MotionOrb` and `DotWave` only touch the camera/mic after a tap, process on the device, and switch off when scrolled away.
- `ExploreCanvas` never captures touch scrolling inline; phones get a full-screen `<dialog>` to explore.

## Batch 7: quick usage

```tsx
<TraceReveal image={{ src: '/avocado.jpg', alt: 'Half an avocado' }} paths={[outlineD, leafD]} viewBox="0 0 400 500" name="Parachichi" />
<LogoEquation name="Kahawa Kona" parts={[{ label: 'K' }, { label: 'coffee bean', visual: <Bean /> }]} result={<Mark />} />
<ObjectLetters as="h1" text="mbao" glyphs={{ 3: <LogRings /> }} reveal />
<MockupStage name="Parachichi" logo={<Mark />} kinds={['tote', 'sign', 'cup']} />   // draw the logo in currentColor
<LogoChallenge title="100 days, 100 logos" total={100} days={days} requestHref={(d) => whatsappHref(phone, `Logo for day ${d}`)} />
```

Notes:
- `TraceReveal` paths must use the photo's coordinates: trace over the photo in Figma/Illustrator at the same
  size as `viewBox` and export the outline. Join holes (a seed, a counter) into one path; it fills with `evenodd`.
- Use `TraceReveal`, `LogoEquation` and `MockupStage` together as one case study: the idea, the craft, then the
  mark in use. They are presentation pieces; keep the brand name and the service in real HTML text nearby.
- Use your own photos and marks. The playground brands and artwork are invented for the demo.

## AI search and crawlers (read before shipping)

ChatGPT's and other AI crawlers mostly **don't run JavaScript**. Anything that only exists after React
renders (headlines, services, prices, address, opening hours) is invisible to them, and to some
search previews. When a site built with this kit needs to be found:
- Pre-render pages (Vite SSG/SSR, or a framework like Next/Astro), so the HTML that's sent contains the copy.
- Keep the key facts in plain HTML text near the top, not inside canvas, WebGL, images or `aria-hidden` art.
- Add `LocalBusiness` JSON-LD in the server HTML (name, address, phone, hours, price range).
- Every effect here keeps its words in the DOM (sr-only text, real headings), so pre-rendering picks them up.

## Contributing

### Rules every new component must follow
1. **Never take over scrolling.** No scroll-snapping or wheel interception.
2. **Have a low-tier version.** Check it with `?tier=low`.
3. **Keep the CTA reachable** during long visual sections.
4. **Respect `prefers-reduced-motion`.**
5. **Load heavy code lazily**, only on devices that will use it.
6. **Stay accessible:** label canvases and SVG maps, use keyboard-operable controls, and give images alt text.
7. **Write it yourself.** Study other libraries for ideas, but never paste their code. Record the
   source and its licence in [CREDITS.md](CREDITS.md).

### Adding a component
1. Create `src/kit/MyComponent/MyComponent.tsx` and export it (and its props type) from `src/kit/index.ts`.
2. Put pure logic (maths, state rules) in a separate `.ts` file next to it and unit-test it.
3. Add a numbered section to the playground in `src/demo/` and list it in `sections.ts`.
4. Add a row to the [At a glance](#at-a-glance) tables and a usage example in this README.
5. Before opening a pull request, run `npm test`, `npm run lint` and `npm run build`; all three must pass.

## Testing on real devices
A typical laptop with integrated graphics (e.g. Intel UHD 620) detects as **mid**, which is a
realistic target. Also open the dev server on a mid-range Android phone: run
`npm run dev -- --host` and visit the LAN URL.

## License

[MIT](LICENSE). The ideas behind some components come from other designers and libraries; see
[CREDITS.md](CREDITS.md). No third-party code is included.
