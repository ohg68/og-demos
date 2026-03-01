import * as Tone from 'tone'

export const INSTRUMENTS = [
  { id: 'piano', name: 'Piano', icon: '🎹', category: 'Keys', previewNote: 'C4' },
  { id: 'electric-piano', name: 'Electric Piano', icon: '🎹', category: 'Keys', previewNote: 'C4' },
  { id: 'organ', name: 'Organ', icon: '🎹', category: 'Keys', previewNote: 'C4' },
  { id: 'synth-pad', name: 'Synth Pad', icon: '🎛️', category: 'Synth', previewNote: 'C4' },
  { id: 'synth-lead', name: 'Synth Lead', icon: '🎛️', category: 'Synth', previewNote: 'C5' },
  { id: 'synth-pluck', name: 'Synth Pluck', icon: '🎛️', category: 'Synth', previewNote: 'C4' },
  { id: 'acoustic-guitar', name: 'Acoustic Guitar', icon: '🎸', category: 'Strings', previewNote: 'E3' },
  { id: 'electric-guitar', name: 'Electric Guitar', icon: '🎸', category: 'Strings', previewNote: 'E3' },
  { id: 'bass', name: 'Bass', icon: '🎸', category: 'Strings', previewNote: 'E2' },
  { id: 'violin', name: 'Violin', icon: '🎻', category: 'Strings', previewNote: 'A4' },
  { id: 'cello', name: 'Cello', icon: '🎻', category: 'Strings', previewNote: 'C3' },
  { id: 'trumpet', name: 'Trumpet', icon: '🎺', category: 'Brass', previewNote: 'C4' },
  { id: 'saxophone', name: 'Saxophone', icon: '🎷', category: 'Brass', previewNote: 'C4' },
  { id: 'flute', name: 'Flute', icon: '🪈', category: 'Woodwind', previewNote: 'C5' },
  { id: 'marimba', name: 'Marimba', icon: '🎵', category: 'Percussion', previewNote: 'C4' },
  { id: 'bells', name: 'Bells', icon: '🔔', category: 'Percussion', previewNote: 'C5' },
]

const synthCache = new Map()

function createSynth(instrumentId) {
  switch (instrumentId) {
    case 'piano':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.8, sustain: 0.2, release: 1.0 },
      })

    case 'electric-piano':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 3,
        modulationIndex: 1.5,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.5, sustain: 0.3, release: 0.8 },
        modulation: { type: 'square' },
        modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 },
      })

    case 'organ':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine8' },
        envelope: { attack: 0.05, decay: 0.1, sustain: 0.9, release: 0.3 },
      })

    case 'synth-pad':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.5, decay: 0.3, sustain: 0.7, release: 2.0 },
      })

    case 'synth-lead':
      return new Tone.MonoSynth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.3 },
        filter: { Q: 3, type: 'lowpass', rolloff: -12 },
        filterEnvelope: { attack: 0.06, decay: 0.2, sustain: 0.5, release: 0.2, baseFrequency: 300, octaves: 4 },
      })

    case 'synth-pluck':
      return new Tone.PluckSynth({ attackNoise: 1, dampening: 4000, resonance: 0.9 })

    case 'acoustic-guitar':
      return new Tone.PluckSynth({ attackNoise: 1.5, dampening: 3000, resonance: 0.95 })

    case 'electric-guitar':
      return new Tone.PluckSynth({ attackNoise: 2, dampening: 5000, resonance: 0.85 })

    case 'bass': {
      const synth = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.3 },
        filter: { Q: 2, type: 'lowpass', rolloff: -24 },
        filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.2, baseFrequency: 200, octaves: 2.6 },
      })
      synth.volume.value = -6
      return synth
    }

    case 'violin':
      return new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2,
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.1, decay: 0.2, sustain: 0.8, release: 0.5 },
        modulation: { type: 'square' },
        modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 },
      })

    case 'cello':
      return new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 1.5,
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.15, decay: 0.3, sustain: 0.8, release: 0.8 },
      })

    case 'trumpet':
      return new Tone.MonoSynth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.05, decay: 0.1, sustain: 0.8, release: 0.3 },
        filter: { Q: 1, type: 'lowpass', rolloff: -12 },
        filterEnvelope: { attack: 0.05, decay: 0.1, sustain: 0.8, release: 0.2, baseFrequency: 800, octaves: 3 },
      })

    case 'saxophone':
      return new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.05, decay: 0.2, sustain: 0.7, release: 0.4 },
        filter: { Q: 2, type: 'bandpass', rolloff: -12 },
        filterEnvelope: { attack: 0.05, decay: 0.15, sustain: 0.6, release: 0.3, baseFrequency: 600, octaves: 2 },
      })

    case 'flute':
      return new Tone.MonoSynth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.1, decay: 0.1, sustain: 0.9, release: 0.5 },
      })

    case 'marimba':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.3 },
      })

    case 'bells':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 8,
        modulationIndex: 2,
        envelope: { attack: 0.001, decay: 2, sustain: 0, release: 2 },
      })

    default:
      return new Tone.PolySynth(Tone.Synth)
  }
}

export function getSynth(instrumentId) {
  if (synthCache.has(instrumentId)) return synthCache.get(instrumentId)
  const synth = createSynth(instrumentId)
  synthCache.set(instrumentId, synth)
  return synth
}

export function previewInstrument(instrumentId) {
  const inst = INSTRUMENTS.find((i) => i.id === instrumentId)
  if (!inst) return

  Tone.start().then(() => {
    const synth = getSynth(instrumentId)
    if (synth.triggerAttackRelease) {
      synth.triggerAttackRelease(inst.previewNote, '4n')
    }
  })
}

export function disposeAllSynths() {
  for (const synth of synthCache.values()) {
    synth.dispose()
  }
  synthCache.clear()
}
