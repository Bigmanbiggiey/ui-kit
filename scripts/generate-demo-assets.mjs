// Generates placeholder SVGs for the playground: a 60-frame "exploding burger" sequence,
// before/after website mockups and a product poster. Replace with real renders in projects.
// Run: npm run demo:assets
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demo')
mkdirSync(join(out, 'sequence'), { recursive: true })

const FRAMES = 60
const W = 1600
const H = 1000
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// Bottom to top. `h` is layer thickness; `draw(y)` returns the SVG for a layer centred at y.
const layers = [
  { h: 70, draw: (y) => `<path d="M560 ${y - 25} h480 q20 0 20 20 v20 q0 30 -40 30 h-440 q-40 0 -40 -30 v-20 q0 -20 20 -20z" fill="#d38a3c"/>` },
  { h: 60, draw: (y) => `<rect x="545" y="${y - 30}" width="510" height="60" rx="28" fill="#4a2414"/><rect x="560" y="${y - 22}" width="480" height="8" rx="4" fill="#6b3a22"/>` },
  { h: 24, draw: (y) => `<path d="M535 ${y - 12} h530 l-20 24 l-30 -10 l-40 30 l-30 -20 l-60 22 l-40 -22 l-50 26 l-40 -26 l-60 20 l-40 -18 l-50 14 l-50 -20z" fill="#f2b81f"/>` },
  { h: 36, draw: (y) => `<path d="M530 ${y} q30 -30 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 v14 h-540z" fill="#5aa83a"/>` },
  { h: 30, draw: (y) => [575, 700, 825, 950].map((x) => `<ellipse cx="${x + 40}" cy="${y}" rx="70" ry="15" fill="#d8402b"/>`).join('') },
  {
    h: 150,
    draw: (y) =>
      `<path d="M550 ${y + 60} q0 -170 250 -170 q250 0 250 170 z" fill="#e39a4a"/>` +
      Array.from({ length: 14 }, (_, i) => {
        const x = 610 + ((i * 97) % 380)
        const sy = y - 40 + ((i * 53) % 80) - 20
        return `<ellipse cx="${x}" cy="${sy}" rx="9" ry="5" transform="rotate(${(i * 37) % 180} ${x} ${sy})" fill="#f7e7c4"/>`
      }).join(''),
  },
]

for (let f = 0; f < FRAMES; f++) {
  const t = easeInOut(f / (FRAMES - 1))
  let y = 760
  const parts = layers.map((layer, i) => {
    const gap = 70 * t * i // layers drift apart as you scroll
    const cy = y - layer.h / 2 - gap
    y -= layer.h - 8
    return layer.draw(cy)
  })
  const shadowScale = 1 - 0.3 * t
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<defs><radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#2a1a12"/><stop offset="1" stop-color="#0b0706"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<ellipse cx="800" cy="840" rx="${330 * shadowScale}" ry="${26 * shadowScale}" fill="#000" opacity=".55"/>
${parts.join('\n')}
</svg>`
  writeFileSync(join(out, 'sequence', `frame-${String(f + 1).padStart(3, '0')}.svg`), svg)
}

const before = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" font-family="Times New Roman, serif">
<rect width="1600" height="900" fill="#ececec"/>
<rect width="1600" height="120" fill="#2b4f9e"/>
<text x="40" y="78" font-size="48" fill="#ffff66" font-weight="bold">MAMA JOY'S KITCHEN!!!</text>
<rect x="0" y="120" width="1600" height="44" fill="#c0c0c0"/>
${['HOME', 'ABOUT US', 'MENU', 'GALLERY', 'CONTACT', 'DOWNLOADS'].map((l, i) => `<text x="${40 + i * 200}" y="150" font-size="22" fill="#0000ee" text-decoration="underline">${l}</text>`).join('')}
<rect x="40" y="200" width="360" height="640" fill="#fff" stroke="#999"/>
<text x="60" y="250" font-size="26" fill="#c00">*** SPECIAL OFFER ***</text>
${Array.from({ length: 9 }, (_, i) => `<rect x="60" y="${280 + i * 55}" width="${250 + ((i * 47) % 70)}" height="16" fill="#bbb"/>`).join('')}
<rect x="440" y="200" width="1120" height="300" fill="#8a8a8a"/>
<text x="1000" y="365" font-size="34" fill="#eee" text-anchor="middle">[ welcome banner image ]</text>
<text x="440" y="560" font-size="30" fill="#333">Welcome to our website. We sell food. Call us on 07xx xxx xxx.</text>
${Array.from({ length: 6 }, (_, i) => `<rect x="440" y="${600 + i * 38}" width="${1060 - ((i * 83) % 260)}" height="14" fill="#c4c4c4"/>`).join('')}
</svg>`

const after = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" font-family="Segoe UI, Arial, sans-serif">
<defs><radialGradient id="g" cx="72%" cy="50%" r="55%"><stop offset="0" stop-color="#3b2416"/><stop offset="1" stop-color="#0e0a08"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#g)"/>
<text x="80" y="90" font-size="26" fill="#f5e6d3" font-weight="700" letter-spacing="4">MAMA JOY'S</text>
${['Menu', 'Story', 'Visit'].map((l, i) => `<text x="${1040 + i * 120}" y="90" font-size="22" fill="#f5e6d3" opacity=".7">${l}</text>`).join('')}
<rect x="1400" y="58" width="140" height="46" rx="23" fill="#e8a33d"/><text x="1470" y="89" font-size="20" fill="#1a110b" text-anchor="middle" font-weight="700">Order</text>
<text x="80" y="370" font-size="110" fill="#fff4e6" font-weight="800">Home-cooked.</text>
<text x="80" y="490" font-size="110" fill="#e8a33d" font-weight="800">Delivered hot.</text>
<text x="84" y="570" font-size="28" fill="#f5e6d3" opacity=".75">Pilau, chapati and stews from our Nairobi kitchen in 30 minutes.</text>
<rect x="80" y="630" width="270" height="68" rx="34" fill="#25a55f"/><text x="215" y="674" font-size="24" fill="#fff" text-anchor="middle" font-weight="700">Order on WhatsApp</text>
<rect x="370" y="630" width="230" height="68" rx="34" fill="none" stroke="#f5e6d3" stroke-opacity=".4"/><text x="485" y="674" font-size="24" fill="#f5e6d3" text-anchor="middle">See the menu</text>
<circle cx="1180" cy="520" r="260" fill="#e8a33d" opacity=".12"/>
<circle cx="1180" cy="520" r="200" fill="#f5e6d3"/><circle cx="1180" cy="520" r="170" fill="#c9772f"/>
${Array.from({ length: 18 }, (_, i) => `<circle cx="${1080 + ((i * 61) % 200)}" cy="${430 + ((i * 43) % 180)}" r="${8 + (i % 4) * 3}" fill="${i % 3 ? '#8a4a1c' : '#5aa83a'}"/>`).join('')}
</svg>`

const poster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
<defs>
<radialGradient id="bg" cx="70%" cy="50%" r="60%"><stop offset="0" stop-color="#1f3b2d"/><stop offset="1" stop-color="#07110c"/></radialGradient>
<linearGradient id="can" x1="0" x2="1"><stop offset="0" stop-color="#7a5d1f"/><stop offset=".35" stop-color="#e3c46f"/><stop offset=".6" stop-color="#c8a24a"/><stop offset="1" stop-color="#5c4514"/></linearGradient>
</defs>
<rect width="1600" height="1000" fill="url(#bg)"/>
<g transform="rotate(-7 1120 500)">
<rect x="1000" y="230" width="240" height="560" rx="28" fill="url(#can)"/>
<rect x="1000" y="390" width="240" height="240" fill="#141414"/>
<rect x="1010" y="215" width="220" height="30" rx="12" fill="#d9d9d9"/>
<rect x="1010" y="775" width="220" height="30" rx="12" fill="#bdbdbd"/>
</g>
<ellipse cx="1120" cy="850" rx="170" ry="18" fill="#000" opacity=".5"/>
</svg>`

// --- ProductRail: garments on transparent backgrounds -------------------------------------
mkdirSync(join(out, 'rail'), { recursive: true })
const tee = (c) => `<path d="M60 20 L100 8 Q120 30 140 8 L180 20 L220 70 L185 92 L170 75 L170 290 L70 290 L70 75 L55 92 L20 70 Z" fill="${c}"/>`
const hoodie = (c) =>
  `<path d="M60 40 Q120 -10 180 40 L225 230 L190 238 L172 110 L172 300 L68 300 L68 110 L50 238 L15 230 Z" fill="${c}"/><path d="M95 40 Q120 75 145 40" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="5"/><rect x="88" y="200" width="64" height="40" rx="8" fill="#000" opacity=".15"/>`
const dress = (c) => `<path d="M90 10 L150 10 L160 90 L215 300 L25 300 L80 90 Z" fill="${c}"/><rect x="82" y="88" width="76" height="12" fill="#000" opacity=".2"/>`
const jacket = (c) =>
  `<path d="M60 20 L100 8 L120 60 L140 8 L180 20 L225 280 L185 285 L172 120 L172 300 L68 300 L68 120 L55 285 L15 280 Z" fill="${c}"/><path d="M120 60 L120 300" stroke="#000" stroke-opacity=".3" stroke-width="4"/>`
const garments = [
  ['linen-tee', tee('#f1ead8')],
  ['kitenge-shirt', tee('#d9622b') + `<g fill="#2b4f9e" opacity=".7">${Array.from({ length: 12 }, (_, i) => `<circle cx="${85 + (i % 4) * 24}" cy="${110 + Math.floor(i / 4) * 55}" r="9"/>`).join('')}</g>`],
  ['charcoal-hoodie', hoodie('#2f2f33')],
  ['sage-dress', dress('#8fae8b')],
  ['denim-jacket', jacket('#3d5a80')],
  ['mustard-hoodie', hoodie('#e0a526')],
]
for (const [name, body] of garments) {
  writeFileSync(join(out, 'rail', `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320">${body}</svg>`)
}

// --- ProductConfigurator: one room, four wall finishes ----------------------------------
mkdirSync(join(out, 'room'), { recursive: true })
const finishes = {
  marble: `<rect width="1200" height="620" fill="#ecebe7"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 150 - 80} 0 C${i * 150 + 40} 160 ${i * 150 - 60} 380 ${i * 150 + 90} 620" stroke="#9a978f" stroke-opacity=".45" stroke-width="${1 + (i % 3)}" fill="none"/>`).join('')}`,
  walnut: `<rect width="1200" height="620" fill="#5b3a24"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 150}" y="0" width="146" height="620" fill="${i % 2 ? '#64412a' : '#573721'}"/>`).join('')}`,
  sage: `<rect width="1200" height="620" fill="#9fb59a"/><rect width="1200" height="620" fill="url(#grain)" opacity=".25"/>`,
  terracotta: `<rect width="1200" height="620" fill="#c46a4a"/><rect width="1200" height="620" fill="url(#grain)" opacity=".2"/>`,
}
for (const [name, wall] of Object.entries(finishes)) {
  writeFileSync(
    join(out, 'room', `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
<defs><pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#000"/></pattern>
<radialGradient id="lamp" cx="78%" cy="30%" r="45%"><stop offset="0" stop-color="#fff3d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient></defs>
${wall}
<rect y="620" width="1200" height="280" fill="#cbb79a"/>
${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 140 - 100}" y1="900" x2="${600 + (i - 5) * 40}" y2="620" stroke="#a8916f" stroke-width="2"/>`).join('')}
<rect width="1200" height="900" fill="url(#lamp)"/>
<rect x="250" y="520" width="560" height="140" rx="26" fill="#efe6d8"/>
<rect x="230" y="600" width="600" height="110" rx="24" fill="#e2d6c3"/>
<rect x="250" y="700" width="20" height="40" fill="#3a2a1d"/><rect x="790" y="700" width="20" height="40" fill="#3a2a1d"/>
<rect x="300" y="545" width="130" height="80" rx="18" fill="#c9773d"/><rect x="630" y="545" width="130" height="80" rx="18" fill="#3f5b4c"/>
<ellipse cx="530" cy="790" rx="170" ry="26" fill="#3a2a1d" opacity=".25"/>
<rect x="420" y="740" width="220" height="16" rx="8" fill="#2d2d2d"/><rect x="520" y="756" width="20" height="36" fill="#2d2d2d"/>
<line x1="940" y1="120" x2="940" y2="720" stroke="#222" stroke-width="6"/><path d="M880 120 h120 l-30 -70 h-60z" fill="#d9a441"/>
<rect x="900" y="720" width="80" height="12" rx="6" fill="#222"/>
<rect x="120" y="150" width="200" height="260" fill="#f4efe6" stroke="#2d2d2d" stroke-width="10"/><path d="M140 380 L200 260 L240 330 L270 290 L300 380 Z" fill="#c9773d" opacity=".7"/>
</svg>`,
  )
}

// --- DeviceMockup: tall full-page captures -----------------------------------------------
const longSite = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 4200" font-family="Segoe UI, Arial, sans-serif">
<rect width="1440" height="4200" fill="#faf6ee"/>
<rect width="1440" height="900" fill="#1f3b2d"/>
<text x="100" y="90" font-size="26" fill="#f5e6c8" font-weight="700" letter-spacing="5">SAMLI SHAMBA</text>
<text x="100" y="420" font-size="120" fill="#f5e6c8" font-weight="800">From seed</text>
<text x="100" y="550" font-size="120" fill="#e3b54a" font-weight="800" font-style="italic">to bottle.</text>
<rect x="100" y="640" width="280" height="70" rx="35" fill="#e3b54a"/><text x="240" y="685" font-size="24" text-anchor="middle" fill="#1f3b2d" font-weight="700">Shop now</text>
<circle cx="1080" cy="470" r="250" fill="#e3b54a" opacity=".2"/><rect x="980" y="300" width="200" height="320" rx="30" fill="#e3b54a"/><rect x="1000" y="250" width="160" height="70" rx="14" fill="#7a5d1f"/>
${['Pure', 'Cold-pressed', 'Small-batch'].map((t, i) => `<rect x="${100 + i * 430}" y="1000" width="390" height="460" rx="28" fill="#fff"/><circle cx="${295 + i * 430}" cy="1170" r="90" fill="#e3b54a" opacity=".35"/><text x="${295 + i * 430}" y="1360" font-size="40" text-anchor="middle" fill="#1f3b2d" font-weight="700">${t}</text>`).join('')}
<text x="100" y="1640" font-size="80" fill="#1f3b2d" font-weight="800">Our process</text>
${[0, 1, 2, 3].map((i) => `<circle cx="140" cy="${1800 + i * 260}" r="40" fill="#1f3b2d"/><text x="140" y="${1814 + i * 260}" font-size="32" text-anchor="middle" fill="#fff" font-weight="700">0${i + 1}</text><rect x="230" y="${1770 + i * 260}" width="${700 - i * 60}" height="30" rx="8" fill="#1f3b2d" opacity=".8"/><rect x="230" y="${1820 + i * 260}" width="900" height="16" rx="8" fill="#1f3b2d" opacity=".25"/><rect x="230" y="${1850 + i * 260}" width="760" height="16" rx="8" fill="#1f3b2d" opacity=".25"/>`).join('')}
<rect x="100" y="2900" width="1240" height="620" rx="40" fill="#1f3b2d"/>
<text x="720" y="3170" font-size="70" text-anchor="middle" fill="#f5e6c8" font-weight="800">"The best samli in Nakuru"</text>
<text x="720" y="3260" font-size="30" text-anchor="middle" fill="#e3b54a">— 1,200+ happy kitchens</text>
<rect y="3700" width="1440" height="500" fill="#14261d"/><text x="100" y="3850" font-size="40" fill="#f5e6c8" font-weight="700">SAMLI SHAMBA</text>
${[0, 1, 2].map((i) => `<rect x="${100 + i * 300}" y="3920" width="220" height="16" rx="8" fill="#f5e6c8" opacity=".3"/>`).join('')}
</svg>`

const phoneApp = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 1700" font-family="Segoe UI, Arial, sans-serif">
<rect width="390" height="1700" fill="#f4f7f2"/>
<rect width="390" height="210" fill="#0f8a3c"/>
<text x="20" y="80" font-size="14" fill="#d8f5e1">Deliver to · Kilimani, Nairobi</text>
<text x="20" y="115" font-size="28" fill="#fff" font-weight="800">10 minute delivery</text>
<rect x="20" y="140" width="350" height="48" rx="24" fill="#fff"/><text x="50" y="170" font-size="15" fill="#8a8a8a">Search "maziwa"</text>
<rect x="20" y="230" width="350" height="60" rx="16" fill="#fff"/><text x="40" y="266" font-size="15" fill="#1d1d1d" font-weight="600">Healthy mode</text><rect x="300" y="248" width="50" height="26" rx="13" fill="#0f8a3c"/><circle cx="336" cy="261" r="10" fill="#fff"/>
<rect x="20" y="305" width="350" height="70" rx="16" fill="#fff4d6"/><text x="40" y="346" font-size="15" fill="#7a5a00" font-weight="600">Free gift on orders above KES 1,500</text>
<text x="20" y="420" font-size="19" fill="#1d1d1d" font-weight="800">Frequent purchases</text>
${Array.from({ length: 12 }, (_, i) => {
  const x = 20 + (i % 3) * 120
  const y = 440 + Math.floor(i / 3) * 170
  const colors = ['#ffe3b3', '#d8f0d0', '#ffd6d6', '#dbe7ff']
  return `<rect x="${x}" y="${y}" width="110" height="155" rx="16" fill="#fff"/><rect x="${x + 10}" y="${y + 10}" width="90" height="80" rx="12" fill="${colors[i % 4]}"/><rect x="${x + 10}" y="${y + 102}" width="70" height="10" rx="5" fill="#1d1d1d" opacity=".7"/><rect x="${x + 10}" y="${y + 122}" width="40" height="10" rx="5" fill="#0f8a3c"/><rect x="${x + 68}" y="${y + 116}" width="32" height="24" rx="8" fill="#0f8a3c"/>`
}).join('')}
<text x="20" y="1170" font-size="19" fill="#1d1d1d" font-weight="800">Fresh from Limuru farms</text>
${[0, 1].map((i) => `<rect x="20" y="${1190 + i * 200}" width="350" height="180" rx="20" fill="${i ? '#d8f0d0' : '#ffe3b3'}"/>`).join('')}
<rect y="1630" width="390" height="70" fill="#fff"/>${[0, 1, 2, 3].map((i) => `<circle cx="${50 + i * 97}" cy="1662" r="12" fill="${i ? '#bdbdbd' : '#0f8a3c'}"/>`).join('')}
</svg>`

// --- Batch 2: packs, cans and boxes for ProductFan, SpecCallouts and VirtualAisle ----------
mkdirSync(join(out, 'packs'), { recursive: true })
const pouch = (name, color, leaf) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 300" font-family="Segoe UI, Arial, sans-serif">
<path d="M20 30 Q110 10 200 30 L210 280 Q110 296 10 280 Z" fill="${color}"/>
<rect x="20" y="24" width="180" height="14" rx="4" fill="#000" opacity=".15"/>
<rect x="34" y="96" width="152" height="150" rx="14" fill="#fffaf0"/>
<circle cx="110" cy="148" r="36" fill="${leaf}" opacity=".85"/>
<path d="M88 150 Q110 112 132 150 Q110 182 88 150z" fill="#fffaf0" opacity=".5"/>
<text x="110" y="214" text-anchor="middle" font-size="22" font-weight="800" fill="#1f2a1f">${name}</text>
<text x="110" y="234" text-anchor="middle" font-size="11" fill="#555">POWDER · 200g</text>
<text x="110" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" letter-spacing="3">SHAMBA</text>
</svg>`
for (const [name, color, leaf] of [
  ['Moringa', '#5a8f3c', '#2f6b2a'],
  ['Baobab', '#d39b45', '#8a5a1c'],
  ['Hibiscus', '#b8325a', '#7a1a3a'],
  ['Amaranth', '#8a5bb8', '#4e2a7a'],
  ['Turmeric', '#e0a526', '#a8650f'],
]) {
  writeFileSync(join(out, 'packs', `${name.toLowerCase()}.svg`), pouch(name, color, leaf))
}

const canCutout = (top, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 400" font-family="Segoe UI, Arial, sans-serif">
<defs><linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#fff" stop-opacity=".25"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>
<rect x="30" y="40" width="140" height="330" rx="16" fill="${top}"/>
<rect x="30" y="40" width="140" height="330" rx="16" fill="url(#m)"/>
<rect x="38" y="26" width="124" height="24" rx="10" fill="#cfcfcf"/><rect x="38" y="360" width="124" height="20" rx="8" fill="#a9a9a9"/>
<text x="100" y="200" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" transform="rotate(-90 100 200)">${label}</text>
</svg>`
writeFileSync(join(out, 'packs', 'can-stevia.svg'), canCutout('#7c1d6f', 'ZERO·SUGAR'))
writeFileSync(join(out, 'packs', 'can-lime.svg'), canCutout('#4d7c0f', 'LIME·FIZZ'))
writeFileSync(join(out, 'packs', 'can-mango.svg'), canCutout('#ea7a0c', 'MANGO'))

const box = (label, color, accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260" font-family="Segoe UI, Arial, sans-serif">
<rect x="20" y="20" width="160" height="230" rx="10" fill="${color}"/>
<rect x="20" y="20" width="160" height="60" rx="10" fill="${accent}"/>
<text x="100" y="60" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">${label}</text>
<circle cx="100" cy="160" r="48" fill="#fff" opacity=".9"/><circle cx="100" cy="160" r="30" fill="${accent}" opacity=".7"/>
</svg>`
for (const [name, color, accent] of [
  ['Unga', '#f5f0e1', '#1d4ed8'],
  ['Chai', '#7a2e1a', '#d97706'],
  ['Crisps', '#facc15', '#dc2626'],
  ['Cereal', '#fde68a', '#16a34a'],
]) {
  writeFileSync(join(out, 'packs', `box-${name.toLowerCase()}.svg`), box(name.toUpperCase(), color, accent))
}

// Poster for CinematicVideoHero: a caramel pour, until a real clip is dropped in.
writeFileSync(
  join(out, 'caramel-poster.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
<defs><linearGradient id="c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3b25e"/><stop offset="1" stop-color="#9a4e12"/></linearGradient>
<radialGradient id="bg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#3a2416"/><stop offset="1" stop-color="#0d0805"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#bg)"/>
<path d="M760 0 C 770 200, 820 260, 800 420 C 790 520, 700 560, 640 620 L 960 620 C 900 560, 820 520, 820 420 C 830 260, 850 200, 860 0 Z" fill="url(#c)"/>
<ellipse cx="800" cy="660" rx="520" ry="90" fill="url(#c)"/>
<path d="M300 660 Q 800 520 1300 660 Q 800 760 300 660z" fill="#c9792c" opacity=".7"/>
<ellipse cx="760" cy="300" rx="14" ry="90" fill="#fff" opacity=".18"/>
<rect y="700" width="1600" height="200" fill="#2a1a10"/>
</svg>`,
)

writeFileSync(join(out, 'long-site.svg'), longSite)
writeFileSync(join(out, 'phone-app.svg'), phoneApp)

writeFileSync(join(out, 'before.svg'), before)
writeFileSync(join(out, 'after.svg'), after)
writeFileSync(join(out, 'product-poster.svg'), poster)
console.log(`Wrote ${FRAMES} sequence frames + before/after + poster to ${out}`)
