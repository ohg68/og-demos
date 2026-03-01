const NOTE_MAP = {
  'C': 'C', 'C#': 'C#', 'Db': 'C#', 'D': 'D', 'D#': 'D#', 'Eb': 'D#',
  'E': 'E', 'F': 'F', 'F#': 'F#', 'Gb': 'F#', 'G': 'G', 'G#': 'G#',
  'Ab': 'G#', 'A': 'A', 'A#': 'A#', 'Bb': 'A#', 'B': 'B',
}

function chordRoot(chord) {
  if (!chord || chord === 'N') return 'C'
  const match = chord.match(/^([A-G][#b]?)/)
  return match ? (NOTE_MAP[match[1]] || match[1]) : 'C'
}

function chordType(chord) {
  if (!chord) return 'maj'
  const root = chord.match(/^[A-G][#b]?/)?.[0] || ''
  const rest = chord.slice(root.length)
  if (rest.startsWith('m7')) return 'm7'
  if (rest.startsWith('min') || rest === 'm') return 'min'
  if (rest.startsWith('7')) return '7'
  if (rest.startsWith('maj7')) return 'maj7'
  if (rest.startsWith('dim')) return 'dim'
  return 'maj'
}

function getChordTones(root, type) {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const rootIdx = notes.indexOf(root)
  const intervals = {
    'maj': [0, 4, 7],
    'min': [0, 3, 7],
    '7': [0, 4, 7, 10],
    'm7': [0, 3, 7, 10],
    'maj7': [0, 4, 7, 11],
    'dim': [0, 3, 6],
  }
  return (intervals[type] || intervals.maj).map((i) => notes[(rootIdx + i) % 12])
}

const OCTAVE = 2

const STYLES = {
  fingered: {
    name: 'Fingered',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '8n', vel: 0.8 },
      { beat: 0.5, dur: '8n', vel: 0.6 },
      { beat: 1, dur: '8n', vel: 0.7 },
      { beat: 1.5, dur: '8n', vel: 0.5 },
      { beat: 2, dur: '8n', vel: 0.8 },
      { beat: 2.5, dur: '8n', vel: 0.6 },
      { beat: 3, dur: '8n', vel: 0.7 },
      { beat: 3.5, dur: '8n', vel: 0.5 },
    ], (tones) => [tones[0], tones[0], tones[2 % tones.length], tones[0], tones[0], tones[1 % tones.length], tones[2 % tones.length], tones[0]], opts),
  },
  picked: {
    name: 'Picked',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '16n', vel: 0.9 },
      { beat: 0.25, dur: '16n', vel: 0.7 },
      { beat: 0.5, dur: '16n', vel: 0.8 },
      { beat: 0.75, dur: '16n', vel: 0.6 },
      { beat: 1, dur: '16n', vel: 0.85 },
      { beat: 1.5, dur: '8n', vel: 0.7 },
      { beat: 2, dur: '16n', vel: 0.9 },
      { beat: 2.25, dur: '16n', vel: 0.7 },
      { beat: 2.5, dur: '16n', vel: 0.8 },
      { beat: 2.75, dur: '16n', vel: 0.6 },
      { beat: 3, dur: '16n', vel: 0.85 },
      { beat: 3.5, dur: '8n', vel: 0.7 },
    ], (tones) => [tones[0], tones[2 % tones.length], tones[0], tones[1 % tones.length], tones[0], tones[2 % tones.length], tones[0], tones[2 % tones.length], tones[0], tones[1 % tones.length], tones[0], tones[2 % tones.length]], opts),
  },
  walking: {
    name: 'Walking',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '4n', vel: 0.8 },
      { beat: 1, dur: '4n', vel: 0.75 },
      { beat: 2, dur: '4n', vel: 0.8 },
      { beat: 3, dur: '4n', vel: 0.75 },
    ], (tones, notes) => {
      const rootIdx = notes.indexOf(tones[0])
      const scale = [0, 2, 4, 5, 7].map((i) => notes[(rootIdx + i) % 12])
      return [scale[0], scale[2], scale[3], scale[4]]
    }, opts),
  },
  synth: {
    name: 'Synth',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '2n', vel: 0.7 },
      { beat: 2, dur: '2n', vel: 0.6 },
    ], (tones) => [tones[0], tones[2 % tones.length]], opts),
  },
  slap: {
    name: 'Slap',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '16n', vel: 1.0 },
      { beat: 0.75, dur: '16n', vel: 0.8 },
      { beat: 1, dur: '8n', vel: 0.9 },
      { beat: 2, dur: '16n', vel: 1.0 },
      { beat: 2.75, dur: '16n', vel: 0.8 },
      { beat: 3, dur: '8n', vel: 0.9 },
      { beat: 3.5, dur: '16n', vel: 0.85 },
    ], (tones) => [tones[0], tones[0], tones[2 % tones.length], tones[0], tones[0], tones[1 % tones.length], tones[0]], opts),
  },
  melodic: {
    name: 'Beatlesque',
    generate: (chords, bpm, opts) => generatePattern(chords, bpm, [
      { beat: 0, dur: '8n', vel: 0.8 },
      { beat: 0.5, dur: '8n', vel: 0.7 },
      { beat: 1, dur: '8n', vel: 0.75 },
      { beat: 1.5, dur: '8n', vel: 0.65 },
      { beat: 2, dur: '8n', vel: 0.8 },
      { beat: 2.5, dur: '8n', vel: 0.7 },
      { beat: 3, dur: '8n', vel: 0.75 },
      { beat: 3.5, dur: '8n', vel: 0.85 },
    ], (tones) => {
      // McCartney style: Root, 5th, Octave, 5th, with some leading tones
      return [tones[0], tones[1 % tones.length], tones[0], tones[2 % tones.length], tones[0], tones[1 % tones.length], tones[0], tones[2 % tones.length]]
    }, opts),
  },
}

function generatePattern(chords, bpm, rhythm, noteSelector, options = {}) {
  const { intensity = 0.7, complexity = 0.5 } = options;
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const beatDuration = 60 / bpm
  const result = []

  for (const chord of chords) {
    const root = chordRoot(chord.chord)
    const type = chordType(chord.chord)
    const tones = getChordTones(root, type)
    const selectedNotes = noteSelector(tones, notes)

    rhythm.forEach((r, i) => {
      if (i < selectedNotes.length) {
        result.push({
          note: `${selectedNotes[i]}${OCTAVE}`,
          time: chord.startTime + r.beat * beatDuration,
          duration: r.dur,
          velocity: (r.vel || 0.7) * (intensity / 0.7),
          chord: chord.chord,
          measure: chord.measure,
        })
      }
    })
  }

  return result
}

export const BASS_STYLES = Object.entries(STYLES).map(([id, s]) => ({ id, name: s.name }))

export function generateBassLine(chords, bpm, styleId = 'fingered', options = {}) {
  const style = STYLES[styleId] || STYLES.fingered
  return style.generate(chords, bpm, options)
}
