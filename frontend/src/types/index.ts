export type WaveType = 'sine' | 'square' | 'sawtooth' | 'triangle'

export interface OscParams {
  id: string
  wave: WaveType
  detune: number   // -100 ~ 100 cents
  gain: number     // 0 ~ 1
  octave: number   // -2 ~ 2
}

export interface FilterParams {
  type: BiquadFilterType
  cutoff: number   // 20 ~ 20000 Hz
  resonance: number // 0 ~ 30
}

export interface EnvelopeParams {
  attack: number  // 0 ~ 2s
  decay: number   // 0 ~ 2s
  sustain: number // 0 ~ 1
  release: number // 0 ~ 3s
}

export interface DelayParams {
  time: number    // 0 ~ 1s
  feedback: number // 0 ~ 0.9
  mix: number     // 0 ~ 1
}

export interface Preset {
  id: string
  name: string
  oscs: OscParams[]
  filter: FilterParams
  envelope: EnvelopeParams
  delay: DelayParams
}

// MIDI note to frequency
export function noteToFreq(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12)
}

// Keyboard layout: 2 octaves from C4 (60)
export const KEYBOARD_NOTES = Array.from({ length: 25 }, (_, i) => 60 + i)
