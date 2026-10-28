// Section order for the playground: number, group and nav are all derived from this list.
export const GROUPS = [
  {
    title: 'From @w.wearebrand',
    blurb: 'Immersive, scroll-driven pieces for premium brands.',
    items: [
      ['scroll-sequence', 'ScrollSequence'],
      ['product-3d-hero', 'Product3DHero'],
      ['route-globe', 'RouteGlobe'],
      ['constellation-field', 'ConstellationField'],
      ['product-rail', 'ProductRail'],
      ['kinetic-headline', 'KineticHeadline'],
      ['virtual-aisle', 'VirtualAisle'],
      ['cinematic-video-hero', 'CinematicVideoHero'],
      ['building-explorer', 'BuildingExplorer'],
      ['seat-picker', 'SeatPicker'],
      ['blueprint-reveal', 'BlueprintReveal'],
      ['signature-draw', 'SignatureDraw'],
      ['spec-callouts', 'SpecCallouts'],
      ['testimonial-tunnel', 'TestimonialTunnel'],
      ['coverflow', 'Coverflow'],
      ['playable-hero', 'PlayableHero'],
    ],
  },
  {
    title: 'From @design.techie',
    blurb: 'Storytelling and “try before you buy” for local businesses.',
    items: [
      ['process-timeline', 'ProcessTimeline'],
      ['before-after', 'BeforeAfter'],
      ['device-mockup', 'DeviceMockup'],
      ['plot-map', 'PlotMap'],
      ['product-configurator', 'ProductConfigurator'],
      ['parallax-stage', 'ParallaxStage'],
      ['steam-rise', 'SteamRise'],
      ['room-tour', 'RoomTour'],
      ['burst-stage', 'BurstStage'],
      ['helix-field', 'HelixField'],
      ['scroll-text-reveal', 'ScrollTextReveal'],
      ['full-bleed-slider', 'FullBleedSlider'],
      ['rotating-badge', 'RotatingBadge'],
      ['product-fan', 'ProductFan'],
      ['arc-gallery', 'ArcGallery'],
      ['project-wall', 'ProjectWall'],
    ],
  },
  {
    title: 'From the wider design community',
    blurb: 'Magic UI, Motion Primitives, React Bits, Fancy Components, Cuberto, OFF+BRAND and Codrops — rebuilt from scratch.',
    items: [
      ['logo-marquee', 'LogoMarquee'],
      ['bento-grid', 'BentoGrid'],
      ['glow-card', 'GlowCard'],
      ['animated-beam', 'AnimatedBeam'],
      ['orbiting-icons', 'OrbitingIcons'],
      ['number-ticker', 'NumberTicker'],
      ['text-scramble', 'TextScramble'],
      ['word-rotate', 'WordRotate'],
      ['scroll-velocity-text', 'ScrollVelocityText'],
      ['magnetic-button', 'MagneticButton'],
      ['custom-cursor', 'CustomCursor'],
      ['cursor-reveal', 'CursorReveal'],
      ['image-trail', 'ImageTrail'],
      ['tilt-card', 'TiltCard'],
      ['dock', 'Dock'],
      ['live-activity-feed', 'LiveActivityFeed'],
      ['stacking-cards', 'StackingCards'],
      ['horizontal-gallery', 'HorizontalGallery'],
      ['expand-gallery', 'ExpandGallery'],
      ['sticky-footer-reveal', 'StickyFooterReveal'],
      ['text-on-path', 'TextOnPath'],
      ['gooey-actions', 'GooeyActions'],
      ['pixel-reveal', 'PixelReveal'],
      ['gravity-tags', 'GravityTags'],
      ['ui-sound', 'SoundProvider'],
    ],
  },
  {
    title: 'Foundations',
    blurb: 'The conversion and performance fixes every page uses.',
    items: [
      ['sticky-cta', 'StickyCTA'],
      ['device-tier', 'useDeviceTier'],
    ],
  },
] as const

/** Index of the first component added in the second research batch, per group. */
export const BATCH_2_START = 6

export const TOTAL = GROUPS.reduce((n, g) => n + g.items.length, 0)

export const numberOf = (id: string) => GROUPS.flatMap((g) => g.items.map(([i]) => i as string)).indexOf(id) + 1
