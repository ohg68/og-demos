import { useEffect, useRef, useCallback } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import { DRUM_ROWS, DRUM_STYLES, generateDrumPattern } from '../../services/drumGenerator'

const DRUM_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899']

let drumSynths = null

function getDrumSynths() {
  if (drumSynths) return drumSynths
  drumSynths = {
    kick: new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 6, oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 } }).toDestination(),
    snare: new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 } }).toDestination(),
    closedHH: new Tone.MetalSynth({ frequency: 400, envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination(),
    openHH: new Tone.MetalSynth({ frequency: 400, envelope: { attack: 0.001, decay: 0.3, release: 0.1 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination(),
    tomHigh: new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 } }).toDestination(),
    tomMid: new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.2 } }).toDestination(),
    tomLow: new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.2 } }).toDestination(),
    crash: new Tone.MetalSynth({ frequency: 300, envelope: { attack: 0.001, decay: 1.0, release: 0.3 }, harmonicity: 5.1, modulationIndex: 40, resonance: 3500, octaves: 1.5 }).toDestination(),
  }
  drumSynths.closedHH.volume.value = -10
  drumSynths.openHH.volume.value = -10
  drumSynths.crash.volume.value = -8
  return drumSynths
}

const SYNTH_KEYS = ['kick', 'snare', 'closedHH', 'openHH', 'tomHigh', 'tomMid', 'tomLow', 'crash']
const NOTE_MAP = { kick: 'C1', snare: null, closedHH: null, openHH: null, tomHigh: 'D3', tomMid: 'A2', tomLow: 'E2', crash: null }

function triggerDrum(row) {
  const synths = getDrumSynths()
  const key = SYNTH_KEYS[row]
  const synth = synths[key]
  const note = NOTE_MAP[key]
  if (note) {
    synth.triggerAttackRelease(note, '8n')
  } else {
    synth.triggerAttackRelease('8n')
  }
}

export default function DrumSequencer() {
  const { drumPattern, drumStyle, setDrumPattern, setDrumStyle, toggleDrumStep, bpm, isPlaying, addTrack } = useProjectStore()
  const seqRef = useRef(null)
  const stepRef = useRef(0)
  const patternRef = useRef(drumPattern)
  patternRef.current = drumPattern

  const handleStyleChange = useCallback((styleId) => {
    setDrumStyle(styleId)
    setDrumPattern(generateDrumPattern(styleId))
  }, [])

  // Playback
  useEffect(() => {
    if (!isPlaying) {
      if (seqRef.current) {
        seqRef.current.stop()
        seqRef.current.dispose()
        seqRef.current = null
        Tone.getTransport().stop()
      }
      stepRef.current = 0
      return
    }

    const startPlayback = async () => {
      await Tone.start()
      Tone.getTransport().bpm.value = bpm

      const seq = new Tone.Sequence(
        (time, step) => {
          stepRef.current = step
          const pattern = patternRef.current
          for (let row = 0; row < 8; row++) {
            if (pattern[row]?.[step]) {
              const key = SYNTH_KEYS[row]
              const synths = getDrumSynths()
              const synth = synths[key]
              const note = NOTE_MAP[key]
              if (note) synth.triggerAttackRelease(note, '8n', time)
              else synth.triggerAttackRelease('8n', time)
            }
          }
        },
        [...Array(16).keys()],
        '16n'
      )

      seq.start(0)
      Tone.getTransport().start()
      seqRef.current = seq
    }

    startPlayback()

    return () => {
      if (seqRef.current) {
        seqRef.current.stop()
        seqRef.current.dispose()
        seqRef.current = null
        Tone.getTransport().stop()
      }
    }
  }, [isPlaying, bpm])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold mb-1">Drum Sequencer</h2>
          <p className="text-sm text-white/40">Create drum patterns or generate from style</p>
        </div>
        <button
          onClick={() => addTrack('Drums', 'drums', { color: '#ef4444' })}
          className="btn-ghost text-xs"
        >
          + Add to Tracks
        </button>
      </div>

      {/* Style selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-white/40 uppercase">Style:</span>
        {DRUM_STYLES.map((s) => (
          <button
            key={s.id}
            onClick={() => handleStyleChange(s.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              drumStyle === s.id
                ? 'bg-accent text-white'
                : 'bg-surface-700 text-white/50 hover:text-white'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="panel p-4 overflow-x-auto">
        <div className="min-w-[640px]">
          {/* Header */}
          <div className="flex items-center gap-1 mb-2 pl-16">
            {Array(16).fill(null).map((_, i) => (
              <div
                key={i}
                className={`w-8 h-5 text-center text-[10px] ${
                  i % 4 === 0 ? 'text-white/50 font-medium' : 'text-white/20'
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>

          {/* Rows */}
          {DRUM_ROWS.map((drum, row) => (
            <div key={row} className="flex items-center gap-1 mb-1">
              <button
                onClick={() => triggerDrum(row)}
                className="w-14 text-right pr-2 text-xs text-white/50 hover:text-white shrink-0 truncate"
                title={drum.name}
              >
                {drum.short}
              </button>
              {drumPattern[row]?.map((active, col) => (
                <button
                  key={col}
                  onClick={() => toggleDrumStep(row, col)}
                  className={`w-8 h-8 rounded transition-all ${
                    active
                      ? 'scale-95'
                      : col % 4 === 0
                        ? 'bg-surface-600 hover:bg-surface-500'
                        : 'bg-surface-700 hover:bg-surface-600'
                  }`}
                  style={active ? { backgroundColor: DRUM_COLORS[row] + 'cc' } : {}}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
