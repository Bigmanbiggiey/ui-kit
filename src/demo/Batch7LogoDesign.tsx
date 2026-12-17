import { LogoChallenge, LogoEquation, MockupStage, ObjectLetters, TraceReveal, whatsappHref, type ChallengeDay } from '../kit'
import { SectionHeader } from './layout'

// All brands and marks below are invented for the playground.
const AVOCADO = 'M200 70 C160 70 140 130 128 190 C98 260 92 330 122 385 C152 440 248 440 278 385 C308 330 302 260 272 190 C260 130 240 70 200 70 Z'
const SEED = 'M152 330 a48 48 0 1 0 96 0 a48 48 0 1 0 -96 0 Z'
const LEAF = 'M200 70 C215 40 245 30 262 36 C252 60 228 74 200 70 Z'

function AvocadoMark({ withName = false }: { withName?: boolean }) {
  return (
    <svg viewBox={withName ? '20 20 360 540' : '80 20 240 440'} className="h-full w-auto" role="img" aria-label="Parachichi">
      <path d={`${AVOCADO} ${SEED}`} fillRule="evenodd" fill="currentColor" />
      <path d={LEAF} fill="currentColor" />
      {withName && (
        <text x="200" y="530" textAnchor="middle" fontSize="52" fontWeight="900" fill="currentColor" letterSpacing="2">
          PARACHICHI
        </text>
      )}
    </svg>
  )
}

const Bean = () => (
  <svg viewBox="0 0 60 80" className="h-16 md:h-24">
    <ellipse cx="30" cy="40" rx="24" ry="34" fill="#6b3f22" />
    <path d="M30 8 C18 28 42 52 30 72" fill="none" stroke="#f5e6d3" strokeWidth="4" strokeLinecap="round" />
  </svg>
)

const Cup = () => (
  <svg viewBox="0 0 80 80" className="h-16 md:h-24">
    <path d="M12 26 H60 L54 70 H18 Z" fill="#1c1917" />
    <path d="M60 34 C76 34 76 54 58 54" fill="none" stroke="#1c1917" strokeWidth="6" />
    <path d="M28 6 C22 14 34 16 28 22 M42 6 C36 14 48 16 42 22" fill="none" stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

// K + bean + cup: a bean whose split line is the K's diagonal, sitting in a cup's curve.
const KahawaMark = () => (
  <svg viewBox="0 0 100 100" className="size-full" role="img" aria-label="Kahawa Kona mark">
    <path d="M14 52 C14 80 34 92 50 92 C66 92 86 80 86 52" fill="none" stroke="#1c1917" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="50" cy="42" rx="22" ry="32" fill="#6b3f22" transform="rotate(-18 50 42)" />
    <path d="M40 16 V68 M42 44 L62 20 M44 42 L64 66" stroke="#f5e6d3" strokeWidth="6" strokeLinecap="round" />
  </svg>
)

const LogRings = () => (
  <svg viewBox="0 0 100 100" className="size-full">
    <circle cx="50" cy="50" r="48" fill="#7c4a2d" />
    {[38, 28, 19, 10].map((r, i) => (
      <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={i % 2 ? '#c28a5c' : '#e7c39a'} strokeWidth="5" />
    ))}
    <path d="M50 50 L92 36" stroke="#3b2214" strokeWidth="3" />
  </svg>
)

const OrangeSlice = () => (
  <svg viewBox="0 0 100 100" className="size-full">
    <circle cx="50" cy="50" r="48" fill="#ea580c" />
    <circle cx="50" cy="50" r="40" fill="#fed7aa" />
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d="M50 50 L50 14 A36 36 0 0 1 75.5 24.5 Z" fill="#fb923c" transform={`rotate(${i * 45} 50 50)`} stroke="#fed7aa" strokeWidth="3" />
    ))}
  </svg>
)

const CHALLENGE_BRANDS = [
  ['Kibanda Grill', 'K + flame', '#dc2626'],
  ['Maji Spa', 'M + water drop', '#0891b2'],
  ['Soko Fresh', 'S + basket weave', '#65a30d'],
  ['Tamu Bakery', 'T + rolling pin', '#d97706'],
  ['Nyota Studio', 'N + star', '#7c3aed'],
  ['Pwani Surf', 'P + wave', '#0284c7'],
  ['Simba Gym', 'S + mane', '#b45309'],
  ['Chai Corner', 'C + steam', '#92400e'],
  ['Baraka Books', 'B + open book', '#1d4ed8'],
  ['Zawadi Gifts', 'Z + ribbon', '#db2777'],
  ['Upepo Travel', 'U + wind', '#0f766e'],
] as const

const CHALLENGE_DAYS: ChallengeDay[] = CHALLENGE_BRANDS.map(([name, idea, color], i) => ({
  day: i + 1,
  name,
  idea,
  mark: (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
      <rect width="40" height="40" rx={i % 3 === 0 ? 20 : 10} fill={color} transform={i % 3 === 2 ? 'rotate(45 20 20) scale(.75) translate(6.6 6.6)' : undefined} />
      <text x="20" y="27" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">
        {name[0]}
      </text>
    </svg>
  ),
}))

export function Batch7LogoDesign() {
  return (
    <>
      <section id="trace-reveal">
        <SectionHeader id="trace-reveal" name="<TraceReveal>">
          A photo of an everyday object, a marker trace that draws over it, a vector selection box, and then the photo
          falls away and the outline fills into the finished logo. Pure CSS transitions on SVG; reduced motion shows the
          mark.
        </SectionHeader>
        <div className="mx-auto max-w-md px-4 pb-24 md:px-8">
          <TraceReveal
            image={{ src: '/demo/avocado.svg', alt: 'Half an avocado with its seed, on a cream background' }}
            paths={[`${AVOCADO} ${SEED}`, LEAF]}
            viewBox="0 0 400 500"
            name="Parachichi"
            tagline="Juice bar · Westlands"
            traceColor="#ef4444"
            markColor="#365314"
            background="#ecfccb"
          />
        </div>
      </section>

      <section id="logo-equation">
        <SectionHeader id="logo-equation" name="<LogoEquation>">
          The concept card designers use to explain a mark: each ingredient gets circled in turn, then the result pops
          in. Put it on case-study pages so clients see the thinking, not just the logo.
        </SectionHeader>
        <div className="mx-auto max-w-4xl px-4 pb-24 md:px-8">
          <LogoEquation
            name="Kahawa Kona"
            kind="Coffee roasters"
            parts={[{ label: 'K' }, { label: 'coffee bean', visual: <Bean /> }, { label: 'cup', visual: <Cup /> }]}
            result={<KahawaMark />}
          />
        </div>
      </section>

      <section id="object-letters">
        <SectionHeader id="object-letters" name="<ObjectLetters>">
          Wordmarks where letters are made of objects. Hover or tab to the first word to swap the letter for the log;
          the second keeps its orange slice. Screen readers hear the plain words.
        </SectionHeader>
        <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-24 md:grid-cols-2 md:px-8">
          <div className="grid place-items-center rounded-[2rem] bg-[#f5ebe0] py-16 text-[#3b2214]">
            <ObjectLetters as="h3" text="mbao" glyphs={{ 3: <LogRings /> }} reveal className="text-8xl font-black tracking-tight md:text-9xl" />
            <p className="mt-3 text-sm tracking-[0.3em] uppercase opacity-70">Furniture · hover me</p>
          </div>
          <div className="grid place-items-center rounded-[2rem] bg-[#14532d] py-16 text-[#fef3c7]">
            <ObjectLetters as="h3" text="Soko" glyphs={{ 1: <OrangeSlice />, 3: <OrangeSlice /> }} className="text-8xl font-black tracking-tight md:text-9xl" />
            <p className="mt-3 text-sm tracking-[0.3em] uppercase opacity-70">Fresh market</p>
          </div>
        </div>
      </section>

      <section id="mockup-stage">
        <SectionHeader id="mockup-stage" name="<MockupStage>">
          Every logo reveal ends on real products. One mark cycles through a tote, apron, shop sign, coffee pouch and cup,
          all drawn in SVG, so no mockup photos are needed. It pauses on hover and only plays while visible.
        </SectionHeader>
        <div className="mx-auto max-w-md px-4 pb-24 md:px-8">
          <MockupStage name="Parachichi" logo={<AvocadoMark withName />} />
        </div>
      </section>

      <section id="logo-challenge">
        <SectionHeader id="logo-challenge" name="<LogoChallenge>">
          A logo-a-day series as a portfolio grid. Tap a mark to see the idea behind it; the next open day links
          straight to a request (WhatsApp here), so the call to action sits inside the work.
        </SectionHeader>
        <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
          <LogoChallenge
            title="30 days, 30 logos"
            total={30}
            days={CHALLENGE_DAYS}
            requestHref={(day) => whatsappHref('0712 345 678', `Hi! I'd like to request a logo for day ${day} of your challenge.`)}
          />
        </div>
      </section>
    </>
  )
}
