export type SoundName = 'click' | 'pop' | 'whoosh' | 'success' | 'error' | 'tick'

let ctx: AudioContext | undefined

/** One shared AudioContext, created lazily on the first sound (always after a user gesture). */
function audio(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number, endFreq?: number) {
  const osc = ac.createOscillator()
  const amp = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur)
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.005)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(amp).connect(ac.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

function noise(ac: AudioContext, start: number, dur: number, gain: number) {
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = ac.createBufferSource()
  src.buffer = buffer
  const filter = ac.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(400, start)
  filter.frequency.exponentialRampToValueAtTime(2400, start + dur)
  const amp = ac.createGain()
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(gain, start + dur * 0.3)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  src.connect(filter).connect(amp).connect(ac.destination)
  src.start(start)
}

/** Plays a short, quiet synthesized UI sound. `volume` is 0–1. */
export function playSound(name: SoundName, volume = 0.5) {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime
  const v = Math.max(0, Math.min(1, volume)) * 0.25
  switch (name) {
    case 'click':
      tone(ac, 1800, t, 0.04, 'square', v * 0.4)
      break
    case 'tick':
      tone(ac, 2600, t, 0.02, 'sine', v * 0.5)
      break
    case 'pop':
      tone(ac, 320, t, 0.12, 'sine', v, 900)
      break
    case 'whoosh':
      noise(ac, t, 0.35, v * 0.6)
      break
    case 'success':
      tone(ac, 660, t, 0.12, 'sine', v)
      tone(ac, 990, t + 0.09, 0.18, 'sine', v)
      break
    case 'error':
      tone(ac, 220, t, 0.18, 'triangle', v, 150)
      break
  }
}
