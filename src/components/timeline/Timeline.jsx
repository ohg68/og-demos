import { useRef, useEffect, useState, useCallback } from 'react'
import { useProjectStore } from '../../store/projectStore'
import PianoRoll from '../sequencer/PianoRoll'

const TRACK_HEIGHT = 60
const HEADER_HEIGHT = 30
const PIXELS_PER_SECOND_BASE = 50

export default function Timeline() {
  const { tracks, bpm, currentTime, setCurrentTime, chordProgression, editingMidiTrackId } = useProjectStore()
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [zoom, setZoom] = useState(1)
  const [scrollX, setScrollX] = useState(0)

  const pps = PIXELS_PER_SECOND_BASE * zoom
  const totalDuration = Math.max(30, ...tracks.map((t) => t.audioBuffer?.duration || 10))

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width
    const h = canvas.height

    ctx.clearRect(0, 0, w, h)

    // Background
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, w, h)

    // Time ruler
    ctx.fillStyle = '#12121a'
    ctx.fillRect(0, 0, w, HEADER_HEIGHT)

    const beatDuration = 60 / bpm
    const startTime = scrollX / pps
    const endTime = startTime + w / pps

    // Beat lines
    ctx.strokeStyle = '#1a1a25'
    ctx.lineWidth = 1
    for (let t = Math.floor(startTime / beatDuration) * beatDuration; t < endTime; t += beatDuration) {
      const x = (t - startTime) * pps
      ctx.beginPath()
      ctx.moveTo(x, HEADER_HEIGHT)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    // Measure lines + labels
    const measureDuration = beatDuration * 4
    ctx.strokeStyle = '#2a2a3a'
    ctx.fillStyle = '#ffffff44'
    ctx.font = '10px monospace'
    for (let t = 0; t < endTime; t += measureDuration) {
      const x = (t - startTime) * pps
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
      const measure = Math.round(t / measureDuration) + 1
      ctx.fillText(`${measure}`, x + 4, 12)
    }

    // Track lanes
    tracks.forEach((track, i) => {
      const y = HEADER_HEIGHT + i * TRACK_HEIGHT

      // Lane background
      ctx.fillStyle = i % 2 === 0 ? '#12121a' : '#0e0e16'
      ctx.fillRect(0, y, w, TRACK_HEIGHT)

      // Track label
      ctx.fillStyle = track.color + '88'
      ctx.fillRect(0, y, 3, TRACK_HEIGHT)
      ctx.fillStyle = '#ffffff88'
      ctx.font = track.isBase ? 'bold 11px sans-serif' : '11px sans-serif'
      ctx.fillText(track.isBase ? '⭐ ' + track.name : track.name, 8, y + 14)

      if (track.isBase) {
        ctx.fillStyle = '#6366f111'
        ctx.fillRect(0, y, w, TRACK_HEIGHT)
      }

      // Audio waveform region
      if (track.audioBuffer) {
        const data = track.audioBuffer.getChannelData(0)
        const duration = track.audioBuffer.duration
        const regionStartX = -startTime * pps
        const regionWidth = duration * pps

        ctx.fillStyle = track.color + '22'
        ctx.fillRect(Math.max(0, regionStartX), y + 20, Math.min(regionWidth, w), TRACK_HEIGHT - 24)

        // Mini waveform
        ctx.fillStyle = track.color + '88'
        const wStart = Math.max(0, regionStartX)
        const wEnd = Math.min(regionStartX + regionWidth, w)
        const midY = y + TRACK_HEIGHT / 2 + 5
        const amp = (TRACK_HEIGHT - 30) / 2

        for (let px = wStart; px < wEnd; px++) {
          const t = (px - regionStartX) / regionWidth
          const sampleIdx = Math.floor(t * data.length)
          const step = Math.max(1, Math.floor(data.length / regionWidth))
          let min = 0, max = 0
          for (let s = 0; s < step; s++) {
            const idx = sampleIdx + s
            if (idx < data.length) {
              if (data[idx] < min) min = data[idx]
              if (data[idx] > max) max = data[idx]
            }
          }
          ctx.fillRect(px, midY + min * amp, 1, (max - min) * amp || 1)
        }
      }

      // MIDI block for instrument/drum/bass tracks
      if (track.type !== 'audio') {
        const blockWidth = totalDuration * pps
        ctx.fillStyle = track.color + '33'
        ctx.strokeStyle = track.color + '66'
        ctx.lineWidth = 1
        const bx = -startTime * pps
        ctx.fillRect(Math.max(0, bx), y + 20, Math.min(blockWidth, w), TRACK_HEIGHT - 24)
        ctx.strokeRect(Math.max(0, bx), y + 20, Math.min(blockWidth, w), TRACK_HEIGHT - 24)
      }

      // Lane border
      ctx.strokeStyle = '#1a1a25'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, y + TRACK_HEIGHT)
      ctx.lineTo(w, y + TRACK_HEIGHT)
      ctx.stroke()
    })

    // Chord regions
    if (chordProgression.length > 0) {
      const cy = HEADER_HEIGHT + tracks.length * TRACK_HEIGHT
      ctx.fillStyle = '#12121a'
      ctx.fillRect(0, cy, w, 24)
      chordProgression.forEach((c) => {
        const x1 = (c.startTime - startTime) * pps
        const x2 = (c.endTime - startTime) * pps
        ctx.fillStyle = '#6366f122'
        ctx.fillRect(x1, cy, x2 - x1, 24)
        ctx.strokeStyle = '#6366f144'
        ctx.strokeRect(x1, cy, x2 - x1, 24)
        ctx.fillStyle = '#6366f1cc'
        ctx.font = 'bold 10px sans-serif'
        ctx.fillText(c.chord, x1 + 4, cy + 16)
      })
    }

    // Playhead
    const playheadX = (currentTime - startTime) * pps
    if (playheadX >= 0 && playheadX <= w) {
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(playheadX, 0)
      ctx.lineTo(playheadX, h)
      ctx.stroke()

      // Triangle
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.moveTo(playheadX - 6, 0)
      ctx.lineTo(playheadX + 6, 0)
      ctx.lineTo(playheadX, 8)
      ctx.closePath()
      ctx.fill()
    }
  }, [tracks, bpm, currentTime, scrollX, zoom, chordProgression, totalDuration, pps])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const container = containerRef.current
    canvas.width = container.clientWidth
    canvas.height = Math.max(200, HEADER_HEIGHT + tracks.length * TRACK_HEIGHT + 30)
    draw()
  }, [draw, tracks.length])

  useEffect(() => {
    draw()
  }, [draw])

  const handleClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left + scrollX
    const time = x / pps
    setCurrentTime(Math.max(0, time))
  }

  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      setZoom((z) => Math.max(0.1, Math.min(10, z + (e.deltaY > 0 ? -0.1 : 0.1))))
    } else {
      setScrollX((s) => Math.max(0, s + e.deltaX))
    }
  }

  if (editingMidiTrackId) {
    return (
      <div className="h-[500px]">
        <PianoRoll />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold mb-1">Timeline</h2>
          <p className="text-sm text-white/40">Arrange and view all tracks</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/40">Zoom:</span>
          <input
            type="range"
            min={0.1}
            max={5}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-24 accent-accent"
          />
          <span className="text-xs text-white/50">{Math.round(zoom * 100)}%</span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="panel overflow-hidden cursor-crosshair"
        onWheel={handleWheel}
      >
        <canvas
          ref={canvasRef}
          onClick={handleClick}
          className="w-full"
          style={{ minHeight: '200px' }}
        />
      </div>
    </div>
  )
}
