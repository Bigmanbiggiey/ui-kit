// Inline SVG props for the ParallaxStage demo. In a real project these would be cut-out
// product photos or Blender renders.

export function MilkBottle() {
  return (
    <svg viewBox="0 0 160 360" className="h-[22rem] drop-shadow-2xl" aria-label="Coconut milk bottle" role="img">
      <rect x="50" y="10" width="60" height="34" rx="8" fill="#2f7a4f" />
      <path d="M52 44 h56 v40 q40 30 40 80 v160 q0 26 -26 26 h-84 q-26 0 -26 -26 v-160 q0 -50 40 -80z" fill="#fbfaf6" />
      <rect x="18" y="170" width="124" height="110" fill="#2f7a4f" />
      <text x="80" y="215" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fbfaf6" fontFamily="Segoe UI, sans-serif">
        NAZI
      </text>
      <text x="80" y="240" textAnchor="middle" fontSize="11" fill="#fbfaf6" opacity=".8" fontFamily="Segoe UI, sans-serif">
        coconut milk
      </text>
      <path d="M40 100 q-6 60 0 160" stroke="#fff" strokeWidth="6" opacity=".7" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function CoconutHalf() {
  return (
    <svg viewBox="0 0 120 80" className="w-full">
      <path d="M4 20 a56 56 0 0 0 112 0z" fill="#6b4226" />
      <ellipse cx="60" cy="20" rx="56" ry="14" fill="#fbfaf6" />
      <ellipse cx="60" cy="20" rx="44" ry="9" fill="#f1ede2" />
    </svg>
  )
}

export function CoconutChunk() {
  return (
    <svg viewBox="0 0 80 60" className="w-full">
      <path d="M6 30 L30 6 L74 18 L60 54 L14 50z" fill="#fbfaf6" />
      <path d="M6 30 L30 6 L74 18" stroke="#6b4226" strokeWidth="8" fill="none" strokeLinejoin="round" />
    </svg>
  )
}

export function Droplet() {
  return (
    <svg viewBox="0 0 40 56" className="w-full">
      <path d="M20 2 C20 2 38 26 38 36 a18 18 0 0 1 -36 0 C2 26 20 2 20 2z" fill="#fbfaf6" />
      <ellipse cx="13" cy="36" rx="4" ry="7" fill="#fff" opacity=".8" />
    </svg>
  )
}

export function Leaf() {
  return (
    <svg viewBox="0 0 100 40" className="w-full">
      <path d="M2 20 Q50 -10 98 20 Q50 50 2 20z" fill="#3f8f5a" />
      <path d="M2 20 H98" stroke="#2f6b43" strokeWidth="2" />
    </svg>
  )
}
