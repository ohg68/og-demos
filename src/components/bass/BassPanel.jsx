import { useState, useEffect, useRef, useCallback } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import { BASS_STYLES, generateBassLine } from '../../services/bassGenerator'

let bassSynth = null
function getBassSynth() {
  if (bassSynth) return bassSynth
  bassSynth = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    filter: { Q: 2, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.2, baseFrequency: 200, octaves: 2.6 },
  }).toDestination()
  bassSynth.volume.value = -6
  return bassSynth
}

export default function BassPanel() {
  const {
    bassStyle, setBassStyle, bassPattern, setBassPattern,
    chordProgression, bpm, analysisReady, isPlaying, addTrack,
  } = useProjectStore()
  const partRef = useRef(null)
  const patternRef = useRef(bassPattern)
  patternRef.current = bassPattern

  const handleGenerate = useCallback(() => {
    if (!chordProgression.length) return
    const pattern = generateBassLine(chordProgression, bpm, bassStyle)
    setBassPattern(pattern)
  }, [chordProgression, bpm, bassStyle])

  // Playback
  useEffect(() => {
    if (!isPlaying || !bassPattern.length) {
      if (partRef.current) {
        partRef.current.stop()
        partRef.current.dispose()
        partRef.current = null
      }
      return
    }

    const startPlayback = async () => {
      await Tone.start()
      const synth = getBassSynth()

      const part = new Tone.Part((time, event) => {
        synth.triggerAttackRelease(event.note, event.duration, time)
      }, bassPattern.map((n) => [n.time, { note: n.note, duration: n.duration }]))

      part.start(0)
      partRef.current = part
    }

    startPlayback()

    return () => {
      if (partRef.current) {
        partRef.current.stop()
        partRef.current.dispose()
        partRef.current = null
      }
    }
  }, [isPlaying, bassPattern])

  const handlePreview = useCallback(() => {
    if (!bassPattern.length) return
    Tone.start().then(() => {
      const synth = getBassSynth()
      const now = Tone.now()
      bassPattern.slice(0, 8).forEach((n, i) => {
        synth.triggerAttackRelease(n.note, '8n', now + i * 0.3)
      })
    })
  }, [bassPattern])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold mb-1">Bass Generator</h2>
          <p className="text-sm text-white/40">Generate bass lines from chord progression</p>
        </div>
        <button
          onClick={() => addTrack('Bass', 'bass', { color: '#22c55e' })}
          className="btn-ghost text-xs"
        >
          + Add to Tracks
        </button>
      </div>

      {!analysisReady && (
        <div className="panel p-6 text-center text-white/40">
          <p>Record or upload a base track first to detect chord progression</p>
        </div>
      )}

      {analysisReady && (
        <>
          {/* Style selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-white/40 uppercase">Style:</span>
            {BASS_STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => setBassStyle(s.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  bassStyle === s.id
                    ? 'bg-success text-white'
                    : 'bg-surface-700 text-white/50 hover:text-white'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={handleGenerate} className="btn-primary">
              Generate Bass Line
            </button>
            {bassPattern.length > 0 && (
              <button onClick={handlePreview} className="btn-ghost">
                Preview
              </button>
            )}
          </div>

          {/* Pattern visualization */}
          {bassPattern.length > 0 && (
            <div className="panel p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
                Bass Line ({bassPattern.length} notes)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {bassPattern.map((n, i) => (
                  <div
                    key={i}
                    className="bg-success/20 border border-success/30 rounded px-2 py-1 text-xs font-mono"
                  >
                    {n.note}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chord reference */}
          <div className="panel p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Chord Progression</h3>
            <div className="flex flex-wrap gap-2">
              {chordProgression.map((c, i) => (
                <div key={i} className="bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-center min-w-[50px]">
                  <div className="text-sm font-bold">{c.chord}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
