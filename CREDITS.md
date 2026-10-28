# Credits & research log

Every component in `src/kit/` is **our own implementation**. We study published work for
*ideas and patterns* (which aren't copyrightable), then rebuild them from scratch to our kit rules:
no dependencies, a low-tier/reduced-motion version, native scrolling and accessible markup.
**No third-party source code is copied into this repo.** Keep it that way: several popular
libraries forbid redistributing their components in a kit (see the licence column).

## Batch 1 & 2: Instagram designers (studied 2026-10-28)

| Source | What we learned from | Components |
|---|---|---|
| [@w.wearebrand](https://www.instagram.com/w.wearebrand/) (agency) | "Websites in 2026" reels: scroll-driven 3D product sites | ScrollSequence, Product3DHero, RouteGlobe, ConstellationField, ProductRail, KineticHeadline, VirtualAisle, CinematicVideoHero, BuildingExplorer, SeatPicker, BlueprintReveal, SignatureDraw, SpecCallouts, TestimonialTunnel, Coverflow, PlayableHero |
| [@design.techie](https://www.instagram.com/design.techie/) (Nishi, product designer) | Storytelling sites for local brands; Figma → Claude → Blender workflow | ProcessTimeline, BeforeAfter, DeviceMockup, PlotMap, ProductConfigurator, ParallaxStage, SteamRise, RoomTour, BurstStage, HelixField, ScrollTextReveal, FullBleedSlider, RotatingBadge, ProductFan, ArcGallery, ProjectWall |

## Batch 3: wider design community (researched 2026-10-28)

| Source | Licence (as published) | Inspired |
|---|---|---|
| [Magic UI](https://magicui.design/docs/components) | MIT | LogoMarquee, BentoGrid, GlowCard (Magic Card + Border Beam), AnimatedBeam, OrbitingIcons, NumberTicker, WordRotate, Dock, LiveActivityFeed (Animated List), ScrollVelocityText |
| [Motion Primitives](https://motion-primitives.com/docs) | Open source (check repo) | MagneticButton, TextScramble, WordRotate (Text Loop), TiltCard, GlowCard (Spotlight), ExpandGallery (Morphing Dialog), Dock |
| [React Bits](https://reactbits.dev/) | MIT + Commons Clause | TiltCard (Profile Card) |
| [Fancy Components](https://www.fancycomponents.dev/) | "Open source and free to use" | ImageTrail, StackingCards, StickyFooterReveal, TextScramble (Scramble In) |
| [Cuberto Mouse Follower](https://github.com/Cuberto/mouse-follower) | Open source (needs GSAP) | CustomCursor, MagneticButton |
| [Lando Norris site by OFF+BRAND](https://www.awwwards.com/sites/lando-norris) (Awwwards Site of the Year 2025) | All rights reserved (website) | CursorReveal (cursor-reactive blob over the hero) |
| [Codrops 2026 tutorials](https://tympanus.net/codrops/tag/scroll/) | Demos MIT unless stated | HorizontalGallery (Horizontal Parallax Gallery), ExpandGallery (Flip fullscreen gallery), StackingCards (Sticky Grid Scroll) |
| [Aceternity UI](https://ui.aceternity.com/licence) | Proprietary: end products OK, **no redistribution of components** | Nothing taken. Listed so nobody pastes it in. |
| [Uiverse](https://uiverse.io) | MIT (per element) | Not used yet; good source for buttons/loaders |

## Batch 4: backlog picks (built 2026-10-28)

| Source | Inspired |
|---|---|
| Fancy Components "Text Along Path" / "Marquee Along SVG Path" | TextOnPath |
| Fancy Components "Gooey SVG Filter" | GooeyActions |
| Fancy Components "Pixelate SVG Filter" | PixelReveal (done on canvas: SVG pixelation is unreliable in Safari) |
| Fancy Components "Gravity" | GravityTags (own ~100-line physics step instead of matter.js) |
| Awwwards 2026 trend "sound as feedback" | SoundProvider / SoundToggle / useUiSound (Web Audio, off by default) |

Browser-API guidance: Google Chrome's *modern-web-guidance* guides `same-document-transitions`
(ExpandGallery), `interactive-content-reveal` (CursorReveal, GlowCard), `motion`, `drag`
(GravityTags) and `menu` (GooeyActions is a disclosure of links, not a `role="menu"`).

## Batch 5: builder accounts on Instagram (studied 2026-10-28)

| Source | What we learned from | Components |
|---|---|---|
| [@ose.builds](https://www.instagram.com/ose.builds/) (Ose, web + app designer) | "5 hero styles" post; med-spa site whose face is the booking menu; Kept, Tend and Sillage app concepts; BILLET keyboard and KALIBR watch sites; QuizWhiz night-to-morning landing page | OrbitHero, SplitHero, HotspotPicker, DotMatrixNumber, TickMeter, DotWave, FlutedGlass, ExplodedView, SkyScroll |
| [@thecreativedudes](https://www.instagram.com/thecreativedudes/) (agency, Lucknow) | QR table ordering: request → waiter accepts → one-time table code, 3 wrong tries blocks | CodeInput |
| [@hamzahbuilds](https://www.instagram.com/hamzahbuilds/) (sites for detailers, roofers, repair shops) | "Every lead you don't answer" reel; detailing hero with a docked booking/price widget; AI-search (GEO) pages | MessageFlood, InstantQuote |
| [@thechriscordero](https://www.instagram.com/thechriscordero/) (AI educator) | Mostly AI-video tooling, not UI. One useful idea: a pack of state orbs (thinking, loading, idle, error) | AgentStatus |

Leftover ideas from this batch were built in batch 6 (NotesPyramid, ScanReveal, KoiPond, MotionOrb), and
@hamzahbuilds' point that AI crawlers don't run JavaScript became the "AI search and crawlers" section of the README.

Browser-API guidance: *modern-web-guidance* `sms-otp-form` (CodeInput: single input, `type="text"` +
`inputmode="numeric"`, hint above the field, WebOTP aborted on submit/unmount, `requestSubmit()`).

## Batch 6: the research backlog (built 2026-10-28)

| Idea | Seen at | Built as | How we kept it light |
|---|---|---|---|
| Explorable draggable canvas | Awwwards trend 2026 | ExploreCanvas | DOM + transforms; full-screen dialog on touch so it never traps scrolling |
| Variable-font cursor proximity text | Fancy Components | ProximityText | One variable font (Roboto Flex), letter centres measured once per resize |
| Scroll-driven 3D image tube | Codrops (Feb 2026, R3F) | ImageTube | CSS 3D instead of WebGL |
| Shader image reveal gallery | Codrops (Feb 2026) | ShaderReveal | Raw WebGL fragment shader (`lib/webgl.ts`), no three.js |
| Fluid glass / liquid chrome backgrounds | React Bits | LiquidBackground | Raw WebGL at 1/3 to 1/2 resolution, paused off screen |
| Tiny playable 3D planet hero | "Messenger" (Awwwards DSOTY 2025) | PlanetHero | Reuses the lazy three.js chunk; about 4 KB of its own |
| Scent notes pyramid | @ose.builds (Sillage) | NotesPyramid | CSS clip-path |
| Plant scan screen | @ose.builds (Tend) | ScanReveal | CSS + Web Animations |
| Cursor-following 3D koi | @ose.builds | KoiPond | 2D canvas, procedural spine, no model |
| Hand-controlled orb | @ose.builds | MotionOrb | Frame-difference motion on 64×48 greyscale, no ML model |

## Researched but not built yet

Nothing from the backlog is left. New ideas go here as they come in.

Deliberately **not** adopted: smooth-scroll libraries (Lenis, Locomotive). Many award sites use
them, but they take over native scrolling, which breaks our "never hijack scroll" rule and was the
top complaint in @w.wearebrand's comments.
