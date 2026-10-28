import { AGENT_LABELS, type AgentState } from './labels'

export interface AgentStatusProps {
  state: AgentState
  /** Text next to the orb. Defaults to a word for each state, e.g. "Thinking…". */
  label?: string
  /** Main orb colour (thinking/searching/listening/working). */
  color?: string
  className?: string
}

const CSS = `
@keyframes as-spin{to{rotate:1turn}}
@keyframes as-breathe{50%{scale:.82;opacity:.75}}
@keyframes as-ring{from{scale:.6;opacity:.9}to{scale:1.9;opacity:0}}
@keyframes as-shake{25%{translate:-2px}75%{translate:2px}}
@keyframes as-pop{from{scale:.4}}
@media (prefers-reduced-motion:reduce){.as-orb *{animation:none!important}}
`

/**
 * The little animated orb + label an AI feature shows while it works: thinking, searching,
 * listening, working, done or error. Each state has its own motion so people can tell them
 * apart at a glance, and the label is announced politely to screen readers when it changes.
 * Pure CSS, no canvas. With reduced motion the orb holds still and the colour carries the state.
 * Inspired by the agent "status orbs" packs shared by @thechriscordero.
 */
export function AgentStatus({ state, label, color = '#a78bfa', className = '' }: AgentStatusProps) {
  const text = label ?? AGENT_LABELS[state]
  return (
    <span className={`inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1.5 pr-4 pl-2 text-sm ${className}`}>
      <Orb state={state} color={color} />
      <span role="status" aria-live="polite">
        {text}
      </span>
      <style>{CSS}</style>
    </span>
  )
}

function Orb({ state, color }: { state: AgentState; color: string }) {
  const base = 'absolute inset-0 rounded-full'
  return (
    <span className="as-orb relative inline-block size-5 shrink-0" aria-hidden data-state={state}>
      {state === 'idle' && <span className={base} style={{ background: `radial-gradient(circle at 35% 30%, #fff8, ${color} 45%, #0000 72%)`, opacity: 0.6 }} />}

      {state === 'thinking' && (
        <>
          <span className={base} style={{ background: `conic-gradient(from 0deg, ${color}, #f0abfc, #67e8f9, ${color})`, animation: 'as-spin 1.6s linear infinite', filter: 'blur(1.5px)' }} />
          <span className="absolute inset-[3px] rounded-full bg-black/40" style={{ animation: 'as-breathe 1.6s ease-in-out infinite' }} />
        </>
      )}

      {state === 'searching' && (
        <>
          <span className={`${base} border border-current/30`} style={{ color }} />
          <span className={base} style={{ animation: 'as-spin 1.1s linear infinite' }}>
            <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
          </span>
          <span className="absolute inset-[6px] rounded-full" style={{ background: color, opacity: 0.5 }} />
        </>
      )}

      {state === 'listening' && (
        <>
          {[0, 0.5, 1].map((d) => (
            <span key={d} className={`${base} border-2`} style={{ borderColor: color, animation: `as-ring 1.5s ${d}s ease-out infinite` }} />
          ))}
          <span className="absolute inset-[5px] rounded-full" style={{ background: color }} />
        </>
      )}

      {state === 'working' && (
        <>
          <span className={`${base} border-2 border-white/10`} />
          <span className={`${base} border-2 border-transparent`} style={{ borderTopColor: color, borderRightColor: color, animation: 'as-spin .8s linear infinite' }} />
          <span className="absolute inset-[5px] rounded-full border-2 border-transparent" style={{ borderBottomColor: '#67e8f9', animation: 'as-spin 1.2s linear infinite reverse' }} />
        </>
      )}

      {state === 'done' && (
        <span className={`${base} grid place-items-center bg-emerald-500`} style={{ animation: 'as-pop .3s cubic-bezier(.34,1.56,.64,1)' }}>
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        </span>
      )}

      {state === 'error' && (
        <span className={`${base} grid place-items-center bg-rose-500 text-[11px] font-black text-white`} style={{ animation: 'as-shake .3s 2' }}>
          !
        </span>
      )}
    </span>
  )
}
