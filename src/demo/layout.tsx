import type { ReactNode } from 'react'
import { GROUPS, numberOf, TOTAL } from './sections'

export function SectionHeader({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  return (
    <header className="mx-auto max-w-5xl px-4 pt-24 pb-10 md:px-8">
      <p className="font-mono text-sm text-emerald-400">
        {String(numberOf(id)).padStart(2, '0')} / {TOTAL}
      </p>
      <h2 className="mt-2 font-mono text-3xl font-bold md:text-4xl">{name}</h2>
      <div className="mt-3 max-w-3xl text-white/70">{children}</div>
    </header>
  )
}

export function GroupBanner({ index }: { index: number }) {
  const g = GROUPS[index]
  return (
    <div className="mt-24 border-y border-white/10 bg-white/[0.03]">
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <p className="text-sm tracking-widest text-white/50 uppercase">Part {index + 1}</p>
        <h2 className="mt-1 text-4xl font-black tracking-tight md:text-5xl">{g.title}</h2>
        <p className="mt-2 text-white/70">{g.blurb}</p>
      </div>
    </div>
  )
}

export function DemoCard({ label }: { label: string }) {
  return (
    <div className="grid aspect-video place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/50">
      {label}
    </div>
  )
}
