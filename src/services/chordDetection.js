import { extractChromaFrames } from './audioAnalysis'

const CHORD_TEMPLATES = {
  'maj': [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
  'min': [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0],
  '7':   [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
  'm7':  [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0],
  'maj7':[1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1],
  'dim': [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
  'aug': [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  'sus4':[1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0],
  'sus2':[1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0],
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function rotateArray(arr, n) {
  const len = arr.length
  const offset = ((n % len) + len) % len
  return [...arr.slice(offset), ...arr.slice(0, offset)]
}

function matchChord(chroma) {
  let bestChord = 'N'
  let bestScore = -Infinity

  for (const [suffix, template] of Object.entries(CHORD_TEMPLATES)) {
    for (let root = 0; root < 12; root++) {
      const rotated = rotateArray(template, -root)
      let score = 0
      for (let i = 0; i < 12; i++) {
        score += chroma[i] * rotated[i]
      }
      if (score > bestScore) {
        bestScore = score
        const name = NOTE_NAMES[root]
        bestChord = suffix === 'maj' ? name : `${name}${suffix}`
      }
    }
  }

  return { chord: bestChord, confidence: bestScore }
}

export function detectChords(audioBuffer, bpm, timeSignature = '4/4') {
  const beatsPerMeasure = parseInt(timeSignature.split('/')[0]) || 4
  const measureDuration = (60 / bpm) * beatsPerMeasure
  const totalDuration = audioBuffer.duration
  const totalMeasures = Math.ceil(totalDuration / measureDuration)

  const chromaFrames = extractChromaFrames(audioBuffer)
  const chords = []

  for (let m = 0; m < totalMeasures; m++) {
    const startTime = m * measureDuration
    const endTime = Math.min((m + 1) * measureDuration, totalDuration)

    // Average chroma in this measure
    const avgChroma = new Float32Array(12)
    let count = 0
    for (const frame of chromaFrames) {
      if (frame.time >= startTime && frame.time < endTime) {
        for (let i = 0; i < 12; i++) avgChroma[i] += frame.chroma[i]
        count++
      }
    }
    if (count > 0) {
      for (let i = 0; i < 12; i++) avgChroma[i] /= count
    }

    const { chord, confidence } = matchChord(Array.from(avgChroma))
    chords.push({
      measure: m + 1,
      startTime,
      endTime,
      chord,
      confidence,
    })
  }

  return chords
}

export function simplifyProgression(chords) {
  const simplified = []
  for (const c of chords) {
    if (simplified.length === 0 || simplified[simplified.length - 1].chord !== c.chord) {
      simplified.push({ ...c })
    } else {
      simplified[simplified.length - 1].endTime = c.endTime
    }
  }
  return simplified
}
