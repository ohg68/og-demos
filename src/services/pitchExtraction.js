import { PitchDetector } from 'pitchy'

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function frequencyToMidi(freq) {
  return 69 + 12 * Math.log2(freq / 440)
}

function midiToNoteName(midi) {
  const note = NOTE_NAMES[Math.round(midi) % 12]
  const octave = Math.floor(Math.round(midi) / 12) - 1
  return `${note}${octave}`
}

export function extractPitchFromBuffer(audioBuffer) {
  const sampleRate = audioBuffer.sampleRate
  const data = audioBuffer.getChannelData(0)

  const frameSize = 2048
  const hopSize = 1024
  const detector = PitchDetector.forFloat32Array(frameSize)

  const notes = []
  let currentNote = null
  let currentStart = 0
  const minClarity = 0.8
  const minDuration = 0.05 // 50ms minimum note

  for (let i = 0; i + frameSize < data.length; i += hopSize) {
    const frame = data.slice(i, i + frameSize)
    const [frequency, clarity] = detector.findPitch(frame, sampleRate)
    const time = i / sampleRate

    if (clarity > minClarity && frequency > 60 && frequency < 2000) {
      const midi = frequencyToMidi(frequency)
      const roundedMidi = Math.round(midi)
      const noteName = midiToNoteName(midi)

      if (currentNote === null || Math.abs(roundedMidi - currentNote.midi) > 1) {
        // New note
        if (currentNote && (time - currentStart) > minDuration) {
          notes.push({
            note: currentNote.name,
            midi: currentNote.midi,
            frequency: currentNote.freq,
            startTime: currentStart,
            endTime: time,
            duration: time - currentStart,
          })
        }
        currentNote = { name: noteName, midi: roundedMidi, freq: frequency }
        currentStart = time
      }
    } else {
      // Silence or unclear
      if (currentNote && (time - currentStart) > minDuration) {
        notes.push({
          note: currentNote.name,
          midi: currentNote.midi,
          frequency: currentNote.freq,
          startTime: currentStart,
          endTime: time,
          duration: time - currentStart,
        })
      }
      currentNote = null
    }
  }

  // Flush last note
  if (currentNote) {
    const endTime = data.length / sampleRate
    if ((endTime - currentStart) > minDuration) {
      notes.push({
        note: currentNote.name,
        midi: currentNote.midi,
        frequency: currentNote.freq,
        startTime: currentStart,
        endTime,
        duration: endTime - currentStart,
      })
    }
  }

  return notes
}
