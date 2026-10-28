import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { SoundContext, useUiSound } from './SoundContext'
import { playSound, type SoundName } from './synth'

const STORAGE_KEY = 'kit-ui-sound'

function readSaved(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

export interface SoundProviderProps {
  children: ReactNode
  /** 0–1. Kept low by default — these are feedback sounds, not music. */
  volume?: number
}

/**
 * Opt-in interface sounds: soft clicks, pops and chimes synthesized with the Web Audio API
 * (no audio files to download). **Off by default**; the visitor turns them on with
 * <SoundToggle>, and the choice is remembered on that device. The AudioContext is only created
 * on the first sound, which always follows a user action, so browsers never block it.
 * Inspired by the 2026 Awwwards trend of "sound as feedback".
 */
export function SoundProvider({ children, volume = 0.5 }: SoundProviderProps) {
  const [enabled, setEnabledState] = useState(readSaved)

  const setEnabled = useCallback(
    (on: boolean) => {
      setEnabledState(on)
      try {
        localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
      } catch {
        // Private mode or blocked storage: the choice just won't persist.
      }
      // Confirm the switch audibly only when turning sound on.
      if (on) playSound('pop', volume)
    },
    [volume],
  )

  const play = useCallback((name: SoundName) => enabled && playSound(name, volume), [enabled, volume])
  const value = useMemo(() => ({ enabled, setEnabled, play }), [enabled, setEnabled, play])

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

/** The on/off switch for interface sounds. Put it somewhere visible, e.g. the header or footer. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const { enabled, setEnabled } = useUiSound()
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
      className={`inline-flex items-center gap-2 rounded-full border border-current/20 px-4 py-2 text-sm hover:bg-current/10 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        {enabled ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /> : <path d="M16 9l5 6M21 9l-5 6" />}
      </svg>
      Sound {enabled ? 'on' : 'off'}
    </button>
  )
}
