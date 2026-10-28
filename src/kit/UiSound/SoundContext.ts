import { createContext, useContext } from 'react'
import type { SoundName } from './synth'

export interface SoundContextValue {
  enabled: boolean
  setEnabled: (on: boolean) => void
  play: (name: SoundName) => void
}

export const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  setEnabled: () => {},
  play: () => {},
})

/**
 * `const { play } = useUiSound()` then `play('pop')` in any handler. Silent unless the visitor
 * has switched sound on with <SoundToggle>.
 */
export function useUiSound() {
  return useContext(SoundContext)
}
