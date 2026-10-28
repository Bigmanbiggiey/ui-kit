import { getTierSignals, useDeviceTier, type DeviceTier } from '../kit'

const DESCRIPTIONS: Record<DeviceTier, string> = {
  high: 'Full 3D at up to 2x pixel density.',
  mid: '3D at 1x pixel density, no antialiasing — typical for integrated GPUs.',
  low: 'No WebGL or canvas effects: posters and still images only.',
}

export function TierPanel() {
  const tier = useDeviceTier()
  const s = getTierSignals()
  const rows: [string, string][] = [
    ['Override (?tier=)', s.override ?? '—'],
    ['Prefers reduced motion', String(s.reducedMotion)],
    ['Data saver', String(s.saveData)],
    ['Connection', s.effectiveType ?? 'unknown'],
    ['Device memory', s.deviceMemory ? `${s.deviceMemory} GB` : 'unknown (non-Chromium)'],
    ['CPU threads', s.cores ? String(s.cores) : 'unknown'],
    ['WebGL', String(s.webgl)],
    ['GPU', s.gpuRenderer ?? 'hidden by browser'],
  ]

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="text-sm tracking-widest text-white/50 uppercase">This device</p>
        <p className="mt-2 text-6xl font-black tracking-tight text-emerald-400">{tier}</p>
        <p className="mt-3 text-white/70">{DESCRIPTIONS[tier]}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {(['low', 'mid', 'high'] as const).map((t) => (
            <a
              key={t}
              href={`?tier=${t}`}
              className={`rounded-full border px-4 py-2 text-sm ${t === tier ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-white/20 hover:border-white/50'}`}
            >
              Preview as {t}
            </a>
          ))}
          <a href="?" className="rounded-full border border-white/20 px-4 py-2 text-sm hover:border-white/50">
            Auto-detect
          </a>
        </div>
      </div>
      <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-white/50">{k}</dt>
            <dd className="text-right font-mono break-all">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
