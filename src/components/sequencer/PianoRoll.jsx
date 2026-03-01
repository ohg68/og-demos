import { useState, useRef, useEffect, useCallback } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import { getSynth } from '../../services/instrumentSynth'

const NOTES = ['B', 'A#', 'A', 'G#', 'G', 'F#', 'F', 'E', 'D#', 'D', 'C#', 'C']
const OCTAVES = [6, 5, 4, 3, 2, 1]
const ALL_NOTES = OCTAVES.flatMap(o => NOTES.map(n => `${n}${o}`))

const ROW_HEIGHT = 24
const COL_WIDTH = 40
const PIANO_WIDTH = 80
const GRID_COLS = 32 // 2 measures of 16th notes

export default function PianoRoll() {
    const { tracks, editingMidiTrackId, setEditingMidiTrack, updateTrack, bpm } = useProjectStore()
    const track = tracks.find(t => t.id === editingMidiTrackId)

    const [notes, setNotes] = useState(track?.midiData || [])
    const containerRef = useRef(null)

    useEffect(() => {
        if (track?.midiData) setNotes(track.midiData)
    }, [track?.id])

    const saveNotes = (updatedNotes) => {
        setNotes(updatedNotes)
        updateTrack(editingMidiTrackId, { midiData: updatedNotes })
    }

    const handleGridClick = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        const col = Math.floor(x / COL_WIDTH)
        const row = Math.floor(y / ROW_HEIGHT)
        const noteName = ALL_NOTES[row]

        // Check if note exists
        const beatDuration = 60 / bpm
        const startTime = col * (beatDuration / 4) // 16th note snapping

        const existingIdx = notes.findIndex(n => n.note === noteName && Math.abs(n.startTime - startTime) < 0.01)

        if (existingIdx >= 0) {
            const newNotes = [...notes]
            newNotes.splice(existingIdx, 1)
            saveNotes(newNotes)
        } else {
            const newNote = {
                note: noteName,
                startTime,
                duration: beatDuration / 4,
                velocity: 0.8
            }
            saveNotes([...notes, newNote])

            // Preview note
            const synth = getSynth(track.instrument || 'piano')
            synth.triggerAttackRelease(noteName, '16n')
        }
    }

    if (!track) return (
        <div className="h-full flex items-center justify-center text-white/20">
            Select a MIDI track to edit notes
        </div>
    )

    return (
        <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold font-display">Piano Roll: <span className="text-accent">{track.name}</span></h2>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Compose and arrange notes</p>
                </div>
                <button
                    onClick={() => setEditingMidiTrack(null)}
                    className="px-3 py-1 bg-surface-700 hover:bg-surface-600 rounded-lg text-xs font-bold transition-all"
                >
                    Exit Editor
                </button>
            </div>

            <div className="flex-1 flex overflow-hidden border border-surface-600 rounded-2xl bg-surface-900/50 relative">
                {/* Piano Keys */}
                <div className="w-20 bg-surface-800 border-r border-surface-600 overflow-y-auto hide-scrollbar z-10">
                    {ALL_NOTES.map(n => (
                        <div
                            key={n}
                            className={`h-6 border-b border-surface-600 flex items-center justify-end pr-2 text-[9px] font-mono ${n.includes('#') ? 'bg-black/40 text-white/40' : 'bg-surface-700 text-white/80'
                                }`}
                            onMouseDown={() => getSynth(track.instrument || 'piano').triggerAttackRelease(n, '8n')}
                        >
                            {n}
                        </div>
                    ))}
                </div>

                {/* Grid Container */}
                <div className="flex-1 overflow-auto custom-scrollbar relative bg-grid-pattern" ref={containerRef}>
                    <div
                        className="relative cursor-crosshair"
                        style={{
                            width: GRID_COLS * COL_WIDTH,
                            height: ALL_NOTES.length * ROW_HEIGHT
                        }}
                        onClick={handleGridClick}
                    >
                        {/* Background Grid Lines */}
                        <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
                            <defs>
                                <pattern id="grid" width={COL_WIDTH} height={ROW_HEIGHT} patternUnits="userSpaceOnUse">
                                    <path d={`M ${COL_WIDTH} 0 L 0 0 0 ${ROW_HEIGHT}`} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                                </pattern>
                                <pattern id="grid-measure" width={COL_WIDTH * 4} height={ROW_HEIGHT * NOTES.length} patternUnits="userSpaceOnUse">
                                    <rect width={COL_WIDTH * 4} height={ROW_HEIGHT * NOTES.length} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#grid)" />
                            <rect width="100%" height="100%" fill="url(#grid-measure)" />
                        </svg>

                        {/* Notes */}
                        {notes.map((n, i) => {
                            const rowIndex = ALL_NOTES.indexOf(n.note)
                            if (rowIndex === -1) return null

                            const beatDuration = 60 / bpm
                            const left = (n.startTime / (beatDuration / 4)) * COL_WIDTH
                            const width = (n.duration / (beatDuration / 4)) * COL_WIDTH

                            return (
                                <div
                                    key={i}
                                    className="absolute rounded-sm border border-white/20 shadow-lg group"
                                    style={{
                                        top: rowIndex * ROW_HEIGHT + 2,
                                        left: left + 2,
                                        width: width - 4,
                                        height: ROW_HEIGHT - 4,
                                        backgroundColor: track.color,
                                    }}
                                >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 p-2 bg-surface-800/30 border border-surface-600 rounded-xl text-[10px] text-white/40 font-bold uppercase tracking-widest">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: track.color }} />
                    <span>Click to Add/Remove</span>
                </div>
                <div className="flex items-center gap-2">
                    <span>Grid: 1/16</span>
                </div>
            </div>
        </div>
    )
}
