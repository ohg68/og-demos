import * as Tone from 'tone'
import { Midi } from '@tonejs/midi'
import MidiWriter from 'midi-writer-js'
import * as lamejs from 'lamejs'

export async function exportWAV(tracks, bpm, duration = 30) {
  const buffer = await renderToBuffer(tracks, duration)
  return audioBufferToWav(buffer)
}

export async function exportMP3(tracks, bpm, duration = 30, bitrate = 128) {
  const buffer = await renderToBuffer(tracks, duration)
  return audioBufferToMp3(buffer, bitrate)
}

async function renderToBuffer(tracks, duration) {
  const sampleRate = 44100
  const length = sampleRate * duration
  const offlineCtx = new OfflineAudioContext(2, length, sampleRate)

  for (const track of tracks) {
    if (track.mute) continue
    if (track.audioBuffer) {
      const source = offlineCtx.createBufferSource()
      source.buffer = track.audioBuffer
      const gain = offlineCtx.createGain()
      gain.gain.value = Math.pow(10, track.volume / 20) || 1
      const panner = offlineCtx.createStereoPanner()
      panner.pan.value = track.pan
      source.connect(gain)
      gain.connect(panner)
      panner.connect(offlineCtx.destination)
      source.start(0)
    }
  }

  return await offlineCtx.startRendering()
}

function audioBufferToMp3(buffer, bitrate = 128) {
  const channels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const mp3encoder = new lamejs.Mp3Encoder(channels, sampleRate, bitrate)
  const mp3Data = []

  const sampleCount = buffer.length
  const left = buffer.getChannelData(0)
  const right = channels > 1 ? buffer.getChannelData(1) : left

  // Convert to Int16
  const leftInt = new Int16Array(sampleCount)
  const rightInt = new Int16Array(sampleCount)
  for (let i = 0; i < sampleCount; i++) {
    leftInt[i] = left[i] < 0 ? left[i] * 0x8000 : left[i] * 0x7FFF
    rightInt[i] = right[i] < 0 ? right[i] * 0x8000 : right[i] * 0x7FFF
  }

  const blockSize = 1152
  for (let i = 0; i < sampleCount; i += blockSize) {
    const leftChunk = leftInt.subarray(i, i + blockSize)
    const rightChunk = rightInt.subarray(i, i + blockSize)
    const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk)
    if (mp3buf.length > 0) mp3Data.push(mp3buf)
  }

  const endBuf = mp3encoder.flush()
  if (endBuf.length > 0) mp3Data.push(endBuf)

  return new Blob(mp3Data, { type: 'audio/mp3' })
}

function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const format = 1 // PCM
  const bitsPerSample = 16

  const dataLength = buffer.length * numChannels * (bitsPerSample / 8)
  const headerLength = 44
  const totalLength = headerLength + dataLength

  const arrayBuffer = new ArrayBuffer(totalLength)
  const view = new DataView(arrayBuffer)

  // WAV header
  writeString(view, 0, 'RIFF')
  view.setUint32(4, totalLength - 8, true)
  writeString(view, 8, 'WAVE')
  writeString(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, format, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true)
  view.setUint16(32, numChannels * (bitsPerSample / 8), true)
  view.setUint16(34, bitsPerSample, true)
  writeString(view, 36, 'data')
  view.setUint32(40, dataLength, true)

  const channels = []
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c))
  }

  let offset = 44
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
      offset += 2
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i))
  }
}

export function exportMIDI(melody, bpm = 120, name = 'Smart Memos Export') {
  const track = new MidiWriter.Track()
  track.setTempo(bpm)
  track.addTrackName(name)

  if (melody && melody.length > 0) {
    const beatDuration = 60 / bpm
    const ticksPerBeat = 128

    melody.forEach((note) => {
      const startTick = Math.round(note.startTime / beatDuration * ticksPerBeat)
      const durationTicks = Math.max(1, Math.round(note.duration / beatDuration * ticksPerBeat))

      track.addEvent(new MidiWriter.NoteEvent({
        pitch: [note.note],
        duration: `T${durationTicks}`,
        startTick,
        velocity: 80,
      }))
    })
  }

  const write = new MidiWriter.Writer([track])
  return new Blob([write.buildFile()], { type: 'audio/midi' })
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportProjectJSON(projectData) {
  const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' })
  return blob
}
