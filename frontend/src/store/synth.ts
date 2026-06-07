import { create } from 'zustand'
import type { OscParams, FilterParams, EnvelopeParams, DelayParams, WaveType, Preset } from '../types'
import { noteOn, noteOff, updateDelay } from '../audio/engine'

const DEFAULT_OSCS: OscParams[] = [
  { id: 'osc1', wave: 'sawtooth', detune: 0, gain: 0.7, octave: 0 },
  { id: 'osc2', wave: 'square', detune: 5, gain: 0.4, octave: -1 },
]

const PRESETS: Preset[] = [
  { id: 'pad', name: 'Pad',
    oscs: [{ id:'osc1',wave:'sine',detune:0,gain:0.6,octave:0},{id:'osc2',wave:'triangle',detune:7,gain:0.4,octave:0}],
    filter: { type:'lowpass', cutoff:2000, resonance:2 },
    envelope: { attack:0.8, decay:0.5, sustain:0.7, release:1.5 },
    delay: { time:0.4, feedback:0.3, mix:0.2 } },
  { id: 'bass', name: 'Bass',
    oscs: [{ id:'osc1',wave:'sawtooth',detune:0,gain:0.8,octave:-1},{id:'osc2',wave:'square',detune:0,gain:0.5,octave:-2}],
    filter: { type:'lowpass', cutoff:800, resonance:5 },
    envelope: { attack:0.01, decay:0.2, sustain:0.6, release:0.3 },
    delay: { time:0.1, feedback:0.1, mix:0.1 } },
  { id: 'lead', name: 'Lead',
    oscs: [{ id:'osc1',wave:'square',detune:0,gain:0.7,octave:0},{id:'osc2',wave:'sawtooth',detune:10,gain:0.3,octave:0}],
    filter: { type:'lowpass', cutoff:5000, resonance:8 },
    envelope: { attack:0.01, decay:0.1, sustain:0.8, release:0.2 },
    delay: { time:0.25, feedback:0.4, mix:0.3 } },
  { id: 'pluck', name: 'Pluck',
    oscs: [{ id:'osc1',wave:'triangle',detune:0,gain:0.8,octave:0},{id:'osc2',wave:'sine',detune:12,gain:0.3,octave:1}],
    filter: { type:'lowpass', cutoff:3000, resonance:1 },
    envelope: { attack:0.001, decay:0.3, sustain:0.2, release:0.5 },
    delay: { time:0.35, feedback:0.5, mix:0.35 } },
]

interface SynthStore {
  oscs: OscParams[]
  filter: FilterParams
  envelope: EnvelopeParams
  delay: DelayParams
  activeNotes: number[]
  presets: Preset[]
  setOscWave: (idx: number, wave: WaveType) => void
  setOscParam: <K extends keyof OscParams>(idx: number, key: K, value: OscParams[K]) => void
  setFilter: <K extends keyof FilterParams>(key: K, value: FilterParams[K]) => void
  setEnvelope: <K extends keyof EnvelopeParams>(key: K, value: EnvelopeParams[K]) => void
  setDelay: <K extends keyof DelayParams>(key: K, value: DelayParams[K]) => void
  pressNote: (note: number) => void
  releaseNote: (note: number) => void
  applyPreset: (preset: Preset) => void
}

export const useSynthStore = create<SynthStore>((set, get) => ({
  oscs: DEFAULT_OSCS,
  filter: { type: 'lowpass', cutoff: 3000, resonance: 4 },
  envelope: { attack: 0.05, decay: 0.3, sustain: 0.7, release: 0.5 },
  delay: { time: 0.3, feedback: 0.3, mix: 0.2 },
  activeNotes: [],
  presets: PRESETS,
  setOscWave: (idx, wave) => {
    const oscs = [...get().oscs]; oscs[idx] = { ...oscs[idx], wave }; set({ oscs })
  },
  setOscParam: (idx, key, value) => {
    const oscs = [...get().oscs]; oscs[idx] = { ...oscs[idx], [key]: value }; set({ oscs })
  },
  setFilter: (key, value) => set({ filter: { ...get().filter, [key]: value } }),
  setEnvelope: (key, value) => set({ envelope: { ...get().envelope, [key]: value } }),
  setDelay: (key, value) => {
    const d = { ...get().delay, [key]: value }; set({ delay: d })
    updateDelay(d.time, d.feedback, d.mix)
  },
  pressNote: (note) => {
    const { oscs, filter, envelope, activeNotes } = get()
    if (activeNotes.includes(note)) return
    noteOn(note, oscs, filter, envelope)
    set({ activeNotes: [...activeNotes, note] })
  },
  releaseNote: (note) => {
    noteOff(note)
    set({ activeNotes: get().activeNotes.filter(n => n !== note) })
  },
  applyPreset: (preset) => {
    set({ oscs: preset.oscs, filter: preset.filter, envelope: preset.envelope, delay: preset.delay })
    updateDelay(preset.delay.time, preset.delay.feedback, preset.delay.mix)
  },
}))
