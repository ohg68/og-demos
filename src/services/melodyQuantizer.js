const SCALES = {
  'C':  [0, 2, 4, 5, 7, 9, 11],
  'C#': [1, 3, 5, 6, 8, 10, 0],
  'D':  [2, 4, 6, 7, 9, 11, 1],
  'D#': [3, 5, 7, 8, 10, 0, 2],
  'E':  [4, 6, 8, 9, 11, 1, 3],
  'F':  [5, 7, 9, 10, 0, 2, 4],
  'F#': [6, 8, 10, 11, 1, 3, 5],
  'G':  [7, 9, 11, 0, 2, 4, 6],
  'G#': [8, 10, 0, 1, 3, 5, 7],
  'A':  [9, 11, 1, 2, 4, 6, 8],
  'A#': [10, 0, 2, 3, 5, 7, 9],
  'B':  [11, 1, 3, 4, 6, 8, 10],
}

const MINOR_SCALES = {
  'Cm':  [0, 2, 3, 5, 7, 8, 10],
  'C#m': [1, 3, 4, 6, 8, 9, 11],
  'Dm':  [2, 4, 5, 7, 9, 10, 0],
  'D#m': [3, 5, 6, 8, 10, 11, 1],
  'Em':  [4, 6, 7, 9, 11, 0, 2],
  'Fm':  [5, 7, 8, 10, 0, 1, 3],
  'F#m': [6, 8, 9, 11, 1, 2, 4],
  'Gm':  [7, 9, 10, 0, 2, 3, 5],
  'G#m': [8, 10, 11, 1, 3, 4, 6],
  'Am':  [9, 11, 0, 2, 4, 5, 7],
  'A#m': [10, 0, 1, 3, 5, 6, 8],
  'Bm':  [11, 1, 2, 4, 6, 7, 9],
}

function getScale(key) {
  return MINOR_SCALES[key] || SCALES[key] || SCALES['C']
}

function snapToScale(midi, scale) {
  const pitchClass = midi % 12
  let closest = scale[0]
  let minDist = Infinity
  for (const s of scale) {
    const dist = Math.min(Math.abs(pitchClass - s), 12 - Math.abs(pitchClass - s))
    if (dist < minDist) {
      minDist = dist
      closest = s
    }
  }
  const octave = Math.floor(midi / 12)
  let snapped = octave * 12 + closest
  if (Math.abs(snapped - midi) > 6) {
    snapped += snapped > midi ? -12 : 12
  }
  return snapped
}

function snapToGrid(time, bpm, gridSize = '16n') {
  const beatDuration = 60 / bpm
  let gridDuration
  switch (gridSize) {
    case '4n': gridDuration = beatDuration; break
    case '8n': gridDuration = beatDuration / 2; break
    case '16n': gridDuration = beatDuration / 4; break
    case '32n': gridDuration = beatDuration / 8; break
    default: gridDuration = beatDuration / 4
  }
  return Math.round(time / gridDuration) * gridDuration
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function midiToNoteName(midi) {
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`
}

export function quantizeMelody(notes, key = 'C', bpm = 120, gridSize = '16n') {
  const scale = getScale(key)

  return notes.map((note) => {
    const snappedMidi = snapToScale(note.midi, scale)
    const snappedStart = snapToGrid(note.startTime, bpm, gridSize)
    const snappedEnd = snapToGrid(note.endTime, bpm, gridSize)
    const duration = Math.max(snappedEnd - snappedStart, 60 / bpm / 4)

    return {
      ...note,
      midi: snappedMidi,
      note: midiToNoteName(snappedMidi),
      startTime: snappedStart,
      endTime: snappedStart + duration,
      duration,
      originalMidi: note.midi,
      originalNote: note.note,
    }
  })
}
