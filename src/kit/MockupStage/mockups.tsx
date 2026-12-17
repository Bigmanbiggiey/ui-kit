import type { ReactNode } from 'react'

export type MockupKind = 'tote' | 'apron' | 'sign' | 'pouch' | 'cup'

export interface MockupDef {
  label: string
  backdrop: string
  surface: string
  ink: string
  /** Where the logo sits, in % of the 400×500 stage. */
  logo: { x: number; y: number; w: number; h: number }
  draw: (surface: string) => ReactNode
}

const shade = 'rgba(0,0,0,.12)'
const shadow = <ellipse cx="200" cy="470" rx="150" ry="14" fill="rgba(0,0,0,.18)" />

// Flat, stylised products drawn for this kit (no photo mockups, no third-party templates).
export const MOCKUPS: Record<MockupKind, MockupDef> = {
  tote: {
    label: 'a tote bag',
    backdrop: 'linear-gradient(160deg,#7f1d1d,#450a0a)',
    surface: '#efe4cf',
    ink: '#991b1b',
    logo: { x: 31, y: 46, w: 38, h: 30 },
    draw: (s) => (
      <>
        {shadow}
        <path d="M140 200 C140 90 260 90 260 200" fill="none" stroke={s} strokeWidth="16" />
        <path d="M140 200 C140 90 260 90 260 200" fill="none" stroke={shade} strokeWidth="16" />
        <path d="M90 190 H310 L326 460 H74 Z" fill={s} />
        <path d="M90 190 H310 L312 214 H88 Z" fill={shade} />
      </>
    ),
  },
  apron: {
    label: 'an apron',
    backdrop: 'linear-gradient(160deg,#e7e5e4,#a8a29e)',
    surface: '#c8a27a',
    ink: '#3f2a1d',
    logo: { x: 33, y: 52, w: 34, h: 26 },
    draw: (s) => (
      <>
        <path d="M150 40 C150 0 250 0 250 40" fill="none" stroke="#5b3a24" strokeWidth="6" />
        <path d="M150 40 L150 140 C110 160 80 200 80 230 L250 230" fill="none" stroke="#5b3a24" strokeWidth="6" />
        <path d="M150 40 H250 V140 C290 160 320 200 320 230 L310 470 H90 L80 230 C80 200 110 160 150 140 Z" fill={s} />
        <path d="M110 330 H290 V410 H110 Z" fill={shade} />
        <path d="M80 230 L20 260 M320 230 L380 260" stroke="#5b3a24" strokeWidth="6" />
      </>
    ),
  },
  sign: {
    label: 'a shop sign',
    backdrop: 'linear-gradient(180deg,#d6d3d1,#78716c)',
    surface: '#1c1917',
    ink: '#d9f99d',
    logo: { x: 28, y: 33, w: 44, h: 34 },
    draw: (s) => (
      <>
        <rect x="0" y="0" width="400" height="40" fill="#44403c" />
        <path d="M120 40 V140 M280 40 V140" stroke="#292524" strokeWidth="6" />
        <rect x="80" y="140" width="240" height="210" rx="18" fill={s} />
        <rect x="80" y="140" width="240" height="210" rx="18" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="4" />
      </>
    ),
  },
  pouch: {
    label: 'a coffee pouch',
    backdrop: 'linear-gradient(160deg,#fafaf9,#d6d3d1)',
    surface: '#a47551',
    ink: '#2b1a10',
    logo: { x: 30, y: 40, w: 40, h: 32 },
    draw: (s) => (
      <>
        {shadow}
        <path d="M100 80 H300 L312 460 Q200 476 88 460 Z" fill={s} />
        <path d="M100 80 H300 L301 104 H99 Z" fill={shade} />
        <path d="M98 128 H302" stroke={shade} strokeWidth="4" strokeDasharray="6 6" />
      </>
    ),
  },
  cup: {
    label: 'a takeaway cup',
    backdrop: 'linear-gradient(160deg,#ecfccb,#a3e635)',
    surface: '#fafaf9',
    ink: '#14532d',
    logo: { x: 31, y: 44, w: 38, h: 30 },
    draw: (s) => (
      <>
        {shadow}
        <rect x="104" y="100" width="192" height="30" rx="10" fill="#e7e5e4" />
        <rect x="114" y="84" width="172" height="22" rx="8" fill="#d6d3d1" />
        <path d="M112 130 H288 L262 460 H138 Z" fill={s} />
      </>
    ),
  },
}
