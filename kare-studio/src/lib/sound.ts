import type { AmbientLevels } from '../types'

// Whisper-soft synthesized Web Audio API feedback, retro game SFX & ambient soundscape engine
export type SoundCue =
  | 'tick'
  | 'pop'
  | 'bubble'
  | 'success'
  | 'chime'
  | 'toggle'
  | 'close'
  | 'flip'
  | 'jump'
  | 'coin'
  | 'stomp'
  | 'laser'
  | 'boom'
  | 'hurt'
  | 'powerup'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99]

export function playPentatonicNote(normY: number, enabled = true): void {
  if (!enabled) return
  const ctx = getCtx()
  if (!ctx) return
  const idx = Math.max(0, Math.min(PENTATONIC.length - 1, Math.floor((1 - normY) * PENTATONIC.length)))
  const freq = PENTATONIC[idx]
  const now = ctx.currentTime

  const osc = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(freq * 2, now)

  const g2 = ctx.createGain()
  g2.gain.setValueAtTime(0.08, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.055, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)

  osc.connect(gain)
  osc2.connect(g2)
  g2.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc2.start(now)
  osc.stop(now + 1.4)
  osc2.stop(now + 1.4)
}

export function playCue(cue: SoundCue, force = false, enabled = false): void {
  if (!force && !enabled) return
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime

  switch (cue) {
    case 'tick': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(1120, now)
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.03)
      gain.gain.setValueAtTime(0.025, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.038)
      break
    }
    case 'pop': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(280, now)
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.06)
      gain.gain.setValueAtTime(0.036, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.085)
      break
    }
    case 'bubble': {
      const base = 360 + Math.random() * 240
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, now)
      osc.frequency.exponentialRampToValueAtTime(base * 2.4, now + 0.028)
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.06)
      gain.gain.setValueAtTime(0.06, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.07)
      break
    }
    case 'flip': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(360, now)
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.05)
      gain.gain.setValueAtTime(0.024, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.065)
      break
    }
    case 'toggle': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(500, now)
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.045)
      gain.gain.setValueAtTime(0.03, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.058)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.062)
      break
    }
    case 'success': {
      const freqs = [523.25, 659.25, 783.99]
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const t = now + idx * 0.055
        osc.type = 'sine'
        osc.frequency.setValueAtTime(f, t)
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.03, t + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.32)
      })
      break
    }
    case 'chime': {
      const notes = [440, 554.37, 659.25]
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const t = now + idx * 0.09
        osc.type = 'sine'
        osc.frequency.setValueAtTime(f, t)
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.03, t + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.9)
      })
      break
    }
    case 'close': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(420, now)
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.09)
      gain.gain.setValueAtTime(0.028, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.12)
      break
    }
    // Crisp soft retro-pixel game sound effects
    case 'jump': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(210, now)
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.11)
      gain.gain.setValueAtTime(0.022, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.13)
      break
    }
    case 'coin': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(988, now)
      osc.frequency.setValueAtTime(1319, now + 0.06)
      gain.gain.setValueAtTime(0.024, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.24)
      break
    }
    case 'stomp': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(260, now)
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.09)
      gain.gain.setValueAtTime(0.055, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.11)
      break
    }
    case 'laser': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(760, now)
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06)
      gain.gain.setValueAtTime(0.014, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.07)
      break
    }
    case 'boom': {
      const buffer = createNoiseBuffer(ctx, 'brown')
      const src = ctx.createBufferSource()
      src.buffer = buffer
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(680, now)
      filter.frequency.exponentialRampToValueAtTime(90, now + 0.24)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.11, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
      src.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      src.start(now)
      src.stop(now + 0.26)
      break
    }
    case 'hurt': {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(210, now)
      osc.frequency.linearRampToValueAtTime(95, now + 0.22)
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.25)
      break
    }
    case 'powerup': {
      ;[440, 554.37, 659.25, 880].forEach((f, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const t = now + i * 0.045
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(f, t)
        gain.gain.setValueAtTime(0.032, t)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.17)
      })
      break
    }
  }
}

// Persistent Procedural Ambient Soundscape Mixer
interface AmbientNodes {
  master: GainNode
  rain: GainNode
  breeze: GainNode
  hearth: GainNode
  drone: GainNode
  crackleTimer?: number
}

let ambient: AmbientNodes | null = null

function createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown'): AudioBuffer {
  const size = ctx.sampleRate * 3
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  if (type === 'brown') {
    let last = 0
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (last + 0.02 * white) / 1.02
      last = data[i]
      data[i] *= 3.0
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08
      b6 = white * 0.115926
    }
  }
  return buffer
}

function ensureAmbient(): AmbientNodes | null {
  if (ambient) return ambient
  const ctx = getCtx()
  if (!ctx) return null

  const master = ctx.createGain()
  master.gain.value = 0.55
  master.connect(ctx.destination)

  const rainSrc = ctx.createBufferSource()
  rainSrc.buffer = createNoiseBuffer(ctx, 'pink')
  rainSrc.loop = true
  const rainFilter = ctx.createBiquadFilter()
  rainFilter.type = 'lowpass'
  rainFilter.frequency.value = 1450
  const rain = ctx.createGain()
  rain.gain.value = 0
  rainSrc.connect(rainFilter)
  rainFilter.connect(rain)
  rain.connect(master)
  rainSrc.start()

  const breezeSrc = ctx.createBufferSource()
  breezeSrc.buffer = createNoiseBuffer(ctx, 'brown')
  breezeSrc.loop = true
  const breezeFilter = ctx.createBiquadFilter()
  breezeFilter.type = 'bandpass'
  breezeFilter.frequency.value = 340
  breezeFilter.Q.value = 1.4
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.09
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 160
  lfo.connect(lfoGain)
  lfoGain.connect(breezeFilter.frequency)
  lfo.start()
  const breeze = ctx.createGain()
  breeze.gain.value = 0
  breezeSrc.connect(breezeFilter)
  breezeFilter.connect(breeze)
  breeze.connect(master)
  breezeSrc.start()

  const hearthSrc = ctx.createBufferSource()
  hearthSrc.buffer = createNoiseBuffer(ctx, 'brown')
  hearthSrc.loop = true
  const hearthFilter = ctx.createBiquadFilter()
  hearthFilter.type = 'lowpass'
  hearthFilter.frequency.value = 210
  const hearth = ctx.createGain()
  hearth.gain.value = 0
  hearthSrc.connect(hearthFilter)
  hearthFilter.connect(hearth)
  hearth.connect(master)
  hearthSrc.start()

  const crackleTimer = window.setInterval(() => {
    if (!ambient || !audioCtx || ambient.hearth.gain.value < 0.03) return
    if (Math.random() > 0.38) return
    const t = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const g = audioCtx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1400 + Math.random() * 1900, t)
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.012)
    g.gain.setValueAtTime(ambient.hearth.gain.value * (0.04 + Math.random() * 0.05), t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.016)
    osc.connect(g)
    g.connect(master)
    osc.start(t)
    osc.stop(t + 0.02)
  }, 190)

  const drone = ctx.createGain()
  drone.gain.value = 0
  const droneFilter = ctx.createBiquadFilter()
  droneFilter.type = 'lowpass'
  droneFilter.frequency.value = 420
  ;[130.81, 196.0, 261.63].forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq
    const g = ctx.createGain()
    g.gain.value = idx === 0 ? 0.14 : idx === 1 ? 0.08 : 0.045
    osc.connect(g)
    g.connect(droneFilter)
    osc.start()
  })
  droneFilter.connect(drone)
  drone.connect(master)

  ambient = { master, rain, breeze, hearth, drone, crackleTimer }
  return ambient
}

export function setAmbientLevels(levels: AmbientLevels, playing: boolean): void {
  const anyActive = levels.rain > 0 || levels.breeze > 0 || levels.hearth > 0 || levels.drone > 0
  if (!playing && !ambient) return
  const nodes = ensureAmbient()
  const ctx = getCtx()
  if (!nodes || !ctx) return
  const now = ctx.currentTime
  const mult = playing && anyActive ? 1 : 0
  nodes.rain.gain.setTargetAtTime((levels.rain / 100) * 0.42 * mult, now, 0.25)
  nodes.breeze.gain.setTargetAtTime((levels.breeze / 100) * 0.52 * mult, now, 0.3)
  nodes.hearth.gain.setTargetAtTime((levels.hearth / 100) * 0.46 * mult, now, 0.25)
  nodes.drone.gain.setTargetAtTime((levels.drone / 100) * 0.38 * mult, now, 0.4)
}
