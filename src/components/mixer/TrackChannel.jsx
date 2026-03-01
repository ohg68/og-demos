import { useState, useRef, useEffect } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import VUMeter from './VUMeter'
import EffectsPanel from './EffectsPanel'

export default function TrackChannel({ track }) {
  const { setTrackVolume, setTrackPan, toggleMute, toggleSolo, setSelectedTrack, selectedTrackId, updateTrack, removeTrack, setEditingMidiTrack, setActivePanel } = useProjectStore()
  const isSelected = selectedTrackId === track.id
  const [editing, setEditing] = useState(false)
  const [tempName, setTempName] = useState(track.name)
  const [showFX, setShowFX] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const handleNameSave = () => {
    if (tempName.trim()) {
      updateTrack(track.id, { name: tempName.trim() })
    } else {
      setTempName(track.name)
    }
    setEditing(false)
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (confirm(`Delete track "${track.name}"?`)) {
      removeTrack(track.id)
    }
  }

  const handlePreview = async (e) => {
    e.stopPropagation()
    if (!track.audioBuffer && !track.midiData) return

    await Tone.start()

    if (track.audioBuffer) {
      const player = new Tone.Player(track.audioBuffer).toDestination()
      player.start()
      // Volume is absolute here just for verification
      player.volume.value = -6
      player.onstop = () => player.dispose()
    } else if (track.midiData) {
      const { getSynth } = await import('../../services/instrumentSynth')
      const synth = getSynth(track.instrument || 'piano')
      const now = Tone.now()
      track.midiData.forEach(n => {
        synth.triggerAttackRelease(n.note, n.duration, now + n.startTime)
      })
    }
  }

  return (
    <div
      className={`panel p-3 flex gap-4 transition-all relative group ${isSelected ? 'ring-2 ring-accent bg-surface-700/50' : 'hover:bg-surface-700/30'
        } ${track.isBase ? 'border-2 border-accent/40 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : ''}`}
      onClick={() => setSelectedTrack(track.id)}
    >
      <div className="flex flex-col items-center gap-2 min-w-[100px]">
        {/* Base Badge & Preview */}
        {track.isBase && (
          <div className="flex flex-col items-center gap-1 w-full absolute -top-8 left-0 right-0 z-20">
            <div className="bg-accent text-[8px] font-black text-white px-2 py-0.5 rounded-full shadow-lg animate-pulse whitespace-nowrap">
              PRIMARY BASE
            </div>
            <button
              onClick={handlePreview}
              className="w-8 h-8 rounded-full bg-white text-accent flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all"
              title="Verify Recording"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor">
                <polygon points="3,1 13,7 3,13" />
              </svg>
            </button>
          </div>
        )}

        {/* Delete button (only on hover or selected) */}
        {!track.isBase && (
          <button
            onClick={handleDelete}
            className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white rounded-full text-[10px] items-center justify-center hidden group-hover:flex z-10"
            title="Delete Track"
          >
            ✕
          </button>
        )}

        {/* Track name / Editor */}
        <div className="w-full text-center mb-1">
          {editing ? (
            <input
              ref={inputRef}
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameSave}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
              className="w-full bg-surface-900 border border-accent rounded text-[10px] text-white px-1 outline-none"
            />
          ) : (
            <div
              onDoubleClick={(e) => { e.stopPropagation(); setEditing(true) }}
              className="text-[10px] font-bold uppercase tracking-tight truncate px-1 cursor-text"
              style={{ color: track.color }}
              title="Double click to rename"
            >
              {track.name}
            </div>
          )}
        </div>

        {/* VU Meter */}
        <VUMeter level={track.mute ? -60 : track.volume * 0.6 - 30} height={80} />

        {/* Volume fader */}
        <div className="relative h-[80px] flex items-center">
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={track.volume / 100}
            onChange={(e) => setTrackVolume(track.id, parseFloat(e.target.value) * 100)}
            className="track-fader"
            style={{ writingMode: 'vertical-lr', direction: 'rtl', height: '80px', width: '20px' }}
            title={`Volume: ${Math.round(track.volume)}%`}
          />
        </div>

        {/* Pan slider */}
        <div className="space-y-1 w-full">
          <div className="flex justify-between text-[8px] text-white/30 px-1 font-bold">
            <span>L</span>
            <span>R</span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={track.pan}
            onChange={(e) => setTrackPan(track.id, parseFloat(e.target.value))}
            className="w-full h-1 accent-accent/60"
          />
        </div>

        {/* Mute / Solo / FX / Edit */}
        <div className="grid grid-cols-2 gap-1 w-full mt-1">
          <button
            onClick={(e) => { e.stopPropagation(); toggleMute(track.id) }}
            className={`h-5 rounded text-[8px] font-bold transition-all border ${track.mute ? 'bg-red-600 border-red-500 text-white' : 'bg-surface-800 border-surface-600 text-white/40 hover:text-white'
              }`}
          >
            MUTE
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); toggleSolo(track.id) }}
            className={`h-5 rounded text-[8px] font-bold transition-all border ${track.solo ? 'bg-warning border-warning-light text-black' : 'bg-surface-800 border-surface-600 text-white/40 hover:text-white'
              }`}
          >
            SOLO
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowFX(!showFX) }}
            className={`h-5 rounded text-[8px] font-bold transition-all border ${showFX ? 'bg-accent/20 border-accent text-accent' : 'bg-surface-800 border-surface-600 text-white/40 hover:text-white'
              }`}
          >
            FX {track.effects.length > 0 ? `(${track.effects.length})` : ''}
          </button>
          {track.type !== 'audio' && (
            <button
              onClick={(e) => { e.stopPropagation(); setEditingMidiTrack(track.id); setActivePanel('timeline') }}
              className="h-5 rounded text-[8px] font-bold bg-surface-800 border border-surface-600 text-white/40 hover:text-accent hover:border-accent transition-all"
            >
              MIDI
            </button>
          )}
        </div>
      </div>

      {showFX && (
        <div className="w-[180px] border-l border-surface-600 pl-4">
          <EffectsPanel trackId={track.id} />
        </div>
      )}
    </div>
  )
}
