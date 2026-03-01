import * as Tone from 'tone'

const sampleCache = new Map()

const SAMPLE_URLS = {
  'salamander-piano': {
    baseUrl: 'https://tonejs.github.io/audio/salamander/',
    notes: ['A0', 'C1', 'D#1', 'F#1', 'A1', 'C2', 'D#2', 'F#2', 'A2', 'C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4', 'F#4', 'A4', 'C5', 'D#5', 'F#5', 'A5', 'C6', 'D#6', 'F#6', 'A6', 'C7', 'D#7', 'F#7', 'A7', 'C8'],
    ext: 'mp3',
  },
}

export async function loadSampler(instrumentId) {
  if (sampleCache.has(instrumentId)) return sampleCache.get(instrumentId)

  const config = SAMPLE_URLS[instrumentId]
  if (!config) return null

  const urls = {}
  for (const note of config.notes) {
    urls[note] = `${note.replace('#', 's')}.${config.ext}`
  }

  return new Promise((resolve) => {
    const sampler = new Tone.Sampler({
      urls,
      baseUrl: config.baseUrl,
      onload: () => {
        sampleCache.set(instrumentId, sampler)
        resolve(sampler)
      },
      onerror: (err) => {
        console.warn('Failed to load samples:', err)
        resolve(null)
      },
    }).toDestination()
  })
}

export function disposeSamplers() {
  for (const sampler of sampleCache.values()) {
    sampler.dispose()
  }
  sampleCache.clear()
}
