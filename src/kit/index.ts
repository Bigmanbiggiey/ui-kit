// From @w.wearebrand — immersive, scroll-driven "wow" pieces
export { ConstellationField, type ConstellationFieldProps } from './ConstellationField/ConstellationField'
export { KineticHeadline, type KineticHeadlineProps } from './KineticHeadline/KineticHeadline'
export { Product3DHero, type Product3DHeroProps } from './Product3DHero/Product3DHero'
export { ProductRail, type ProductRailProps, type RailItem } from './ProductRail/ProductRail'
export { RouteGlobe, type RouteGlobeProps } from './RouteGlobe/RouteGlobe'
export { RouteMap } from './RouteGlobe/RouteMap'
export type { GlobeCity, GlobeRoute } from './RouteGlobe/types'
export { ScrollSequence, type ScrollSequenceProps } from './ScrollSequence/ScrollSequence'
// …batch 2
export { BlueprintReveal, type BlueprintLabel, type BlueprintRevealProps } from './BlueprintReveal/BlueprintReveal'
export { BuildingExplorer, type BuildingExplorerProps, type BuildingFloor } from './BuildingExplorer/BuildingExplorer'
export { CinematicVideoHero, type CinematicVideoHeroProps, type VideoSource } from './CinematicVideoHero/CinematicVideoHero'
export { Coverflow, type CoverflowProps } from './Coverflow/Coverflow'
export { PlayableHero, type PlayableHeroProps } from './PlayableHero/PlayableHero'
export { SeatPicker, type SeatPickerProps } from './SeatPicker/SeatPicker'
export { seatId, seatTotal, toggleSeat, type SeatRow } from './SeatPicker/seats'
export { SignatureDraw, type SignatureDrawProps } from './SignatureDraw/SignatureDraw'
export { SpecCallouts, type SpecCallout, type SpecCalloutsProps } from './SpecCallouts/SpecCallouts'
export { TestimonialTunnel, type Testimonial, type TestimonialTunnelProps } from './TestimonialTunnel/TestimonialTunnel'
export { VirtualAisle, type AisleItem, type VirtualAisleProps } from './VirtualAisle/VirtualAisle'

// From @design.techie — storytelling and "try before you buy" for local brands
export { BeforeAfter, type BeforeAfterImage, type BeforeAfterProps } from './BeforeAfter/BeforeAfter'
export { DeviceMockup, type DeviceMockupProps } from './DeviceMockup/DeviceMockup'
export { ParallaxStage, type ParallaxLayer, type ParallaxStageProps } from './ParallaxStage/ParallaxStage'
export { PlotMap, type PlotMapProps } from './PlotMap/PlotMap'
export { centroid, countByStatus, gridPlots, parsePoints, type Plot, type PlotStatus } from './PlotMap/plots'
export { ProcessTimeline, type ProcessStep, type ProcessTimelineProps } from './ProcessTimeline/ProcessTimeline'
export {
  ProductConfigurator,
  type ProductConfiguratorProps,
  type ProductVariant,
} from './ProductConfigurator/ProductConfigurator'
// …batch 2
export { ArcGallery, type ArcGalleryProps, type ArcItem } from './ArcGallery/ArcGallery'
export { BurstStage, type BurstStageProps } from './BurstStage/BurstStage'
export { FullBleedSlider, type FullBleedSliderProps, type Slide } from './FullBleedSlider/FullBleedSlider'
export { HelixField, type HelixFieldProps } from './HelixField/HelixField'
export { ProductFan, type FanItem, type ProductFanProps } from './ProductFan/ProductFan'
export { ProjectWall, type ProjectWallProps, type WallItem } from './ProjectWall/ProjectWall'
export { RoomTour, type RoomTourProps, type TourRoom } from './RoomTour/RoomTour'
export { RotatingBadge, type RotatingBadgeProps } from './RotatingBadge/RotatingBadge'
export { ScrollTextReveal, type RevealToken, type ScrollTextRevealProps } from './ScrollTextReveal/ScrollTextReveal'
export { SteamRise, type SteamRiseProps } from './SteamRise/SteamRise'

// Foundations — conversion and performance fixes every page uses
export { StickyCTA, type CTAAction, type StickyCTAProps } from './StickyCTA/StickyCTA'
export {
  classifyTier,
  getDeviceTier,
  getTierSignals,
  useDeviceTier,
  usePrefersReducedMotion,
  type DeviceTier,
  type TierSignals,
} from './hooks/useDeviceTier'
export { useInView } from './hooks/useInView'
export { measureProgress, useScrollProgress, type ProgressMode } from './hooks/useScrollProgress'
export { equirect, focusRotation, latLngToVector3 } from './lib/geo'
export { normalizeKenyanPhone, whatsappHref } from './lib/whatsapp'

// Batch 3 — from wider research (Magic UI, Motion Primitives, React Bits, Fancy Components,
// Cuberto, OFF+BRAND, Codrops). All re-implemented from scratch; see CREDITS.md.
export { AnimatedBeam, type AnimatedBeamProps, type BeamNode } from './AnimatedBeam/AnimatedBeam'
export { BentoGrid, type BentoGridProps, type BentoItem } from './BentoGrid/BentoGrid'
export { CursorReveal, type CursorRevealProps } from './CursorReveal/CursorReveal'
export { CustomCursor, type CustomCursorProps } from './CustomCursor/CustomCursor'
export { Dock, type DockItem, type DockProps } from './Dock/Dock'
export { ExpandGallery, type ExpandGalleryProps, type GalleryItem } from './ExpandGallery/ExpandGallery'
export { GlowCard, type GlowCardProps } from './GlowCard/GlowCard'
export { HorizontalGallery, type HorizontalGalleryProps, type HorizontalPanel } from './HorizontalGallery/HorizontalGallery'
export { ImageTrail, type ImageTrailProps } from './ImageTrail/ImageTrail'
export { LiveActivityFeed, type Activity, type LiveActivityFeedProps } from './LiveActivityFeed/LiveActivityFeed'
export { LogoMarquee, type LogoMarqueeProps } from './LogoMarquee/LogoMarquee'
export { MagneticButton, type MagneticButtonProps } from './MagneticButton/MagneticButton'
export { NumberTicker, type NumberTickerProps } from './NumberTicker/NumberTicker'
export { OrbitingIcons, type Orbit, type OrbitingIconsProps } from './OrbitingIcons/OrbitingIcons'
export { ScrollVelocityText, type ScrollVelocityTextProps } from './ScrollVelocityText/ScrollVelocityText'
export { StackingCards, type StackCard, type StackingCardsProps } from './StackingCards/StackingCards'
export { StickyFooterReveal, type StickyFooterRevealProps } from './StickyFooterReveal/StickyFooterReveal'
export { TextScramble, type TextScrambleProps } from './TextScramble/TextScramble'
export { TiltCard, type TiltCardProps } from './TiltCard/TiltCard'
export { WordRotate, type WordRotateProps } from './WordRotate/WordRotate'
export { registerProperty } from './lib/registerProperty'

// Batch 4 — backlog picks (Fancy Components + Awwwards 2026 trends), re-implemented from scratch.
export { GooeyActions, type GooeyAction, type GooeyActionsProps } from './GooeyActions/GooeyActions'
export { GravityTags, type GravityTag, type GravityTagsProps } from './GravityTags/GravityTags'
export { PixelReveal, type PixelRevealProps } from './PixelReveal/PixelReveal'
export { TextOnPath, type TextOnPathProps } from './TextOnPath/TextOnPath'
export { CURVES, type CurveName } from './TextOnPath/paths'
export { SoundProvider, SoundToggle, type SoundProviderProps } from './UiSound/UiSound'
export { useUiSound, type SoundContextValue } from './UiSound/SoundContext'
export { playSound, type SoundName } from './UiSound/synth'

// Batch 5 — @ose.builds, @thecreativedudes, @hamzahbuilds and @thechriscordero, re-implemented from scratch.
export { AgentStatus, type AgentStatusProps } from './AgentStatus/AgentStatus'
export { AGENT_LABELS, type AgentState } from './AgentStatus/labels'
export { CodeInput, type CodeInputProps } from './CodeInput/CodeInput'
export { DotMatrixNumber, type DotMatrixNumberProps } from './DotMatrix/DotMatrixNumber'
export { TickMeter, type TickMeterProps } from './DotMatrix/TickMeter'
export { DOT_FONT, layoutDots } from './DotMatrix/font'
export { DotWave, type DotWaveProps } from './DotWave/DotWave'
export { idleLevels } from './DotWave/levels'
export { ExplodedView, type ExplodedLayer, type ExplodedViewProps } from './ExplodedView/ExplodedView'
export { FlutedGlass, type FlutedGlassProps } from './FlutedGlass/FlutedGlass'
export { HotspotPicker, type Hotspot, type HotspotItem, type HotspotPickerProps } from './HotspotPicker/HotspotPicker'
export { InstantQuote, type InstantQuoteProps } from './InstantQuote/InstantQuote'
export { defaultSelection, quoteSummary, quoteTotal, toggleOption, type QuoteGroup, type QuoteOption, type QuoteSelection } from './InstantQuote/quote'
export { MessageFlood, type MessageFloodProps } from './MessageFlood/MessageFlood'
export { OrbitHero, type OrbitHeroProps, type OrbitPhoto } from './OrbitHero/OrbitHero'
export { SkyScroll, type SkyScrollProps, type SkyStep } from './SkyScroll/SkyScroll'
export { mixHex, skyAt } from './SkyScroll/sky'
export { SplitHero, type SplitHeroProps } from './SplitHero/SplitHero'

// Batch 6: the research backlog (Awwwards/Codrops/React Bits/Fancy Components ideas + batch-5 leftovers).
export { ExploreCanvas, type CanvasItem, type ExploreCanvasProps } from './ExploreCanvas/ExploreCanvas'
export { centreOn, clampPan } from './ExploreCanvas/pan'
export { ImageTube, type ImageTubeProps, type TubeImage } from './ImageTube/ImageTube'
export { KoiPond, type KoiPondProps } from './KoiPond/KoiPond'
export { LiquidBackground, type LiquidBackgroundProps } from './LiquidBackground/LiquidBackground'
export { MotionOrb, type MotionOrbProps } from './MotionOrb/MotionOrb'
export { motionCentroid } from './MotionOrb/motion'
export { NotesPyramid, type NotesPyramidProps, type PyramidTier } from './NotesPyramid/NotesPyramid'
export { PlanetHero, type PlanetHeroProps, type PlanetMarker } from './PlanetHero/PlanetHero'
export { ProximityText, type ProximityTextProps } from './ProximityText/ProximityText'
export { proximity, variationAt } from './ProximityText/proximity'
export { ScanReveal, type ScanRevealProps } from './ScanReveal/ScanReveal'
export { ShaderReveal, type ShaderRevealProps } from './ShaderReveal/ShaderReveal'
export { createShaderQuad, loadTexture } from './lib/webgl'

// Batch 7: @poojasharmadesigns (logo designer), re-implemented from scratch.
export { LogoChallenge, type ChallengeDay, type LogoChallengeProps } from './LogoChallenge/LogoChallenge'
export { challengeProgress, type ChallengeProgress } from './LogoChallenge/progress'
export { LogoEquation, type EquationPart, type LogoEquationProps } from './LogoEquation/LogoEquation'
export { equationStep } from './LogoEquation/equation'
export { MockupStage, type MockupStageProps } from './MockupStage/MockupStage'
export { MOCKUPS, type MockupKind } from './MockupStage/mockups'
export { ObjectLetters, type ObjectLettersProps } from './ObjectLetters/ObjectLetters'
export { splitLetters, type LetterSegment } from './ObjectLetters/letters'
export { TraceReveal, type TraceRevealProps } from './TraceReveal/TraceReveal'
export type { TracePhase, TraceTimings } from './TraceReveal/phases'
