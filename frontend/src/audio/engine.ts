import type { OscParams, FilterParams, EnvelopeParams, DelayParams } from '../types'
import { noteToFreq } from '../types'

let ctx: AudioContext | null = null
let analyser: AnalyserNode | null = null
let masterGain: GainNode | null = null
let delayNode: DelayNode | null = null
let delayFeedback: GainNode | null = null
let delayMix: GainNode | null = null
let dryGain: GainNode | null = null

export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    analyser = ctx.createAnalyser()
    analyser.fftSize = 2048
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.8

    // Delay effect chain
    delayNode = ctx.createDelay(2.0)
    delayFeedback = ctx.createGain()
    delayMix = ctx.createGain()
    dryGain = ctx.createGain()

    // Routing: source -> dryGain -> masterGain
    //          source -> delayNode -> delayMix -> masterGain
    //          delayNode -> delayFeedback -> delayNode (feedback loop)
    dryGain.connect(masterGain)
    delayNode.connect(delayFeedback)
    delayFeedback.connect(delayNode)
    delayNode.connect(delayMix)
    delayMix.connect(masterGain)

    masterGain.connect(analyser)
    analyser.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function getAnalyser(): AnalyserNode | null {
  getAudioContext()
  return analyser
}

export function updateDelay(time: number, feedback: number, mix: number) {
  getAudioContext()
  if (delayNode) delayNode.delayTime.value = time
  if (delayFeedback) delayFeedback.gain.value = feedback
  if (delayMix) delayMix.gain.value = mix
  if (dryGain) dryGain.gain.value = 1 - mix
}

// Active voices
interface Voice {
  oscs: OscillatorNode[]
  gains: GainNode[]
  envGain: GainNode
  filter: BiquadFilterNode
}

const activeVoices = new Map<number, Voice>()

export function noteOn(
  midiNote: number,
  oscs: OscParams[],
  filter: FilterParams,
  envelope: EnvelopeParams
) {
  const ac = getAudioContext()
  if (activeVoices.has(midiNote)) noteOff(midiNote)

  const freq = noteToFreq(midiNote)
  const now = ac.currentTime
  const envGain = ac.createGain()
  const filterNode = ac.createBiquadFilter()

  filterNode.type = filter.type
  filterNode.frequency.value = filter.cutoff
  filterNode.Q.value = filter.resonance

  // ADSR Attack + Decay
  envGain.gain.setValueAtTime(0, now)
  envGain.gain.linearRampToValueAtTime(1, now + envelope.attack)
  envGain.gain.linearRampToValueAtTime(envelope.sustain, now + envelope.attack + envelope.decay)

  const voiceOscs: OscillatorNode[] = []
  const voiceGains: GainNode[] = []

  for (const osc of oscs) {
    const o = ac.createOscillator()
    const g = ac.createGain()
    o.type = osc.wave
    o.frequency.value = freq * Math.pow(2, osc.octave)
    o.detune.value = osc.detune
    g.gain.value = osc.gain
    o.connect(g)
    g.connect(envGain)
    o.start(now)
    voiceOscs.push(o)
    voiceGains.push(g)
  }

  envGain.connect(filterNode)
  filterNode.connect(dryGain!)
  filterNode.connect(delayNode!)

  activeVoices.set(midiNote, { oscs: voiceOscs, gains: voiceGains, envGain, filter: filterNode })
}

export function noteOff(midiNote: number) {
  const ac = getAudioContext()
  const voice = activeVoices.get(midiNote)
  if (!voice) return
  const now = ac.currentTime
  // Release
  voice.envGain.gain.cancelScheduledValues(now)
  voice.envGain.gain.setValueAtTime(voice.envGain.gain.value, now)
  voice.envGain.gain.linearRampToValueAtTime(0, now + 0.3)
  setTimeout(() => {
    voice.oscs.forEach(o => { try { o.stop() } catch {} })
    activeVoices.delete(midiNote)
  }, 400)
}

export function getWaveformData(): Float32Array {
  const a = getAnalyser()
  if (!a) return new Float32Array(0)
  const data = new Float32Array(a.frequencyBinCount)
  a.getFloatTimeDomainData(data)
  return data
}

export function getSpectrumData(): Uint8Array {
  const a = getAnalyser()
  if (!a) return new Uint8Array(0)
  const data = new Uint8Array(a.frequencyBinCount)
  a.getByteFrequencyData(data)
  return data
}
