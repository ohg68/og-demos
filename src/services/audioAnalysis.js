import Meyda from 'meyda'

/**
 * Main audio analysis entry point.
 */
export function analyzeAudio(audioBuffer) {
  const sampleRate = audioBuffer.sampleRate
  const channelData = audioBuffer.getChannelData(0)

  const bpm = detectBPM(channelData, sampleRate)
  const key = detectKey(channelData, sampleRate)
  const timeSignature = estimateTimeSignature(channelData, sampleRate, bpm)
  const style = detectStyle(channelData, sampleRate, bpm)

  return { bpm, key, timeSignature, style }
}

/**
 * Intelligent genre/style detection based on energy, tempo and spectral features.
 */
function detectStyle(data, sampleRate, bpm) {
  // 1. Compute RMS energy to detect acoustic vs heavy
  let totalEnergy = 0
  for (let i = 0; i < data.length; i++) totalEnergy += data[i] * data[i]
  const rms = Math.sqrt(totalEnergy / data.length)

  // 2. Simple classification logic
  // Fast + Heavy/Moderate = Rock
  if (bpm > 100 && rms > 0.08) return { genre: 'rock', drum: 'rock', bass: 'picked' }

  // Mid + Heavy = Hip Hop
  if (bpm < 105 && rms > 0.12) return { genre: 'hiphop', drum: 'hiphop', bass: 'synth' }

  // Over 110 but very quiet = Pop
  if (bpm > 110) return { genre: 'pop', drum: 'pop', bass: 'fingered' }

  // Default fallback is now Rock if there's any significant energy, otherwise Folk
  if (rms > 0.05) return { genre: 'rock', drum: 'rock', bass: 'picked' }
  return { genre: 'folk', drum: 'pop', bass: 'fingered' }
}

/**
 * Onset-based BPM detection.
 */
function detectBPM(data, sampleRate) {
  const bufferSize = 2048
  const energies = []

  for (let i = 0; i + bufferSize < data.length; i += bufferSize) {
    const frame = data.slice(i, i + bufferSize)
    let energy = 0
    for (let j = 0; j < frame.length; j++) {
      energy += frame[j] * frame[j]
    }
    energies.push(energy / bufferSize)
  }

  const threshold = (energies.reduce((a, b) => a + b, 0) / energies.length) * 1.5
  const onsets = []
  for (let i = 1; i < energies.length - 1; i++) {
    if (energies[i] > threshold && energies[i] > energies[i - 1] && energies[i] > energies[i + 1]) {
      onsets.push(i)
    }
  }

  if (onsets.length < 2) return 120

  const intervals = []
  for (let i = 1; i < onsets.length; i++) {
    intervals.push(((onsets[i] - onsets[i - 1]) * bufferSize) / sampleRate)
  }

  const bpmCandidates = intervals.map((t) => Math.round(60 / t)).filter((b) => b >= 60 && b <= 200)

  if (bpmCandidates.length === 0) return 120

  const counts = {}
  bpmCandidates.forEach((b) => {
    const rounded = Math.round(b / 2) * 2
    counts[rounded] = (counts[rounded] || 0) + 1
  })

  const bestBpm = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  return Number(bestBpm[0])
}

/**
 * Key detection using Krumhansl-Schmuckler profiles.
 */
function detectKey(data, sampleRate) {
  const chroma = computeChroma(data, sampleRate)
  const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

  const majorProfile = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
  const minorProfile = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

  let bestKey = 'C'
  let bestCorr = -Infinity

  for (let i = 0; i < 12; i++) {
    const rotated = [...chroma.slice(i), ...chroma.slice(0, i)]
    const majCorr = correlate(rotated, majorProfile)
    const minCorr = correlate(rotated, minorProfile)

    if (majCorr > bestCorr) {
      bestCorr = majCorr
      bestKey = keys[i]
    }
    if (minCorr > bestCorr) {
      bestCorr = minCorr
      bestKey = keys[i] + 'm'
    }
  }

  return bestKey
}

/**
 * Efficient Chroma extraction using Meyda.
 */
function computeChroma(data, sampleRate) {
  const bufferSize = 4096
  const chromaSum = new Float32Array(12).fill(0)
  let frameCount = 0

  for (let i = 0; i + bufferSize <= data.length; i += bufferSize) {
    const frame = data.slice(i, i + bufferSize)
    const chroma = Meyda.extract('chroma', frame)
    if (chroma) {
      for (let j = 0; j < 12; j++) chromaSum[j] += chroma[j]
      frameCount++
    }
  }

  if (frameCount === 0) return new Float32Array(12).fill(1)

  const result = chromaSum.map((v) => v / frameCount)
  const max = Math.max(...result) || 1
  return result.map((v) => v / max)
}

function correlate(a, b) {
  const meanA = a.reduce((s, v) => s + v, 0) / a.length
  const meanB = b.reduce((s, v) => s + v, 0) / b.length
  let num = 0, denA = 0, denB = 0
  for (let i = 0; i < a.length; i++) {
    const da = a[i] - meanA
    const db = b[i] - meanB
    num += da * db
    denA += da * da
    denB += db * db
  }
  return num / Math.sqrt(denA * denB || 1)
}

function estimateTimeSignature(data, sampleRate, bpm) {
  const beatDuration = 60 / bpm
  const samplesPerBeat = Math.round(beatDuration * sampleRate)
  const beatsPerMeasureOptions = [3, 4]

  let best = '4/4'
  let bestScore = -Infinity

  for (const beats of beatsPerMeasureOptions) {
    const measureSamples = samplesPerBeat * beats
    let score = 0
    let count = 0

    for (let start = 0; start + measureSamples < data.length; start += measureSamples) {
      const firstBeatEnergy = computeEnergy(data, start, samplesPerBeat)
      let avgOther = 0
      for (let b = 1; b < beats; b++) {
        avgOther += computeEnergy(data, start + b * samplesPerBeat, samplesPerBeat)
      }
      avgOther /= (beats - 1)
      score += firstBeatEnergy / (avgOther || 1)
      count++
    }

    if (count > 0) {
      score /= count
      if (score > bestScore) {
        bestScore = score
        best = `${beats}/4`
      }
    }
  }

  return best
}

function computeEnergy(data, start, length) {
  let energy = 0
  const end = Math.min(start + length, data.length)
  for (let i = start; i < end; i++) {
    energy += data[i] * data[i]
  }
  return energy / length
}

/**
 * Extracts chroma frames for visualization or timeline analysis.
 */
export function extractChromaFrames(audioBuffer, frameSize = 4096, hopSize = 2048) {
  const data = audioBuffer.getChannelData(0)
  const sampleRate = audioBuffer.sampleRate
  const frames = []

  for (let i = 0; i + frameSize <= data.length; i += hopSize) {
    const frame = data.slice(i, i + frameSize)
    const chroma = Meyda.extract('chroma', frame)
    if (chroma) {
      const max = Math.max(...chroma) || 1
      frames.push({
        time: i / sampleRate,
        chroma: Array.from(chroma).map((v) => v / max),
      })
    }
  }

  return frames
}
