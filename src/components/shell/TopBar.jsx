import { useState, useRef, useEffect } from 'react'
import { useStore } from 'zustand'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import DriveAuth from '../drive/DriveAuth'
import SettingsModal from '../common/SettingsModal'
import { Undo, Redo, Settings, Activity } from 'lucide-react'

export default function TopBar() {
  const { projectName, setProjectName, isDirty, lastSaved } = useProjectStore()
  const { undo, redo, pastStates, futureStates } = useStore(useProjectStore.temporal, (state) => state)

  const [editing, setEditing] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [audioStatus, setAudioStatus] = useState(Tone.getContext().state)
  const inputRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      if (Tone.getContext().state !== audioStatus) {
        setAudioStatus(Tone.getContext().state)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [audioStatus])

  const handleResumeAudio = async () => {
    await Tone.start()
    setAudioStatus(Tone.getContext().state)
  }

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  // Hotkeys for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  return (
    <div className="h-16 flex items-center px-6 glass border-b border-white/5 z-50 shrink-0">
      {/* Undo/Redo Group */}
      <div className="flex items-center gap-1.5 mr-6">
        <button
          onClick={undo}
          disabled={pastStates.length === 0}
          className="p-2 rounded-lg hover:bg-white/5 disabled:opacity-20 transition-all text-white/70"
          title="Undo (Ctrl+Z)"
        >
          <Undo size={18} />
        </button>
        <button
          onClick={redo}
          disabled={futureStates.length === 0}
          className="p-2 rounded-lg hover:bg-white/5 disabled:opacity-20 transition-all text-white/70"
          title="Redo (Ctrl+Y)"
        >
          <Redo size={18} />
        </button>
      </div>

      <div className="h-6 w-px bg-white/10 mx-2" />

      {/* Project name / Editing area */}
      <div className="flex items-center gap-3 ml-4">
        {editing ? (
          <input
            ref={inputRef}
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
            className="bg-black/40 border border-accent/50 rounded-lg px-3 py-1 text-lg font-display font-black outline-none w-64"
          />
        ) : (
          <h1
            onClick={() => setEditing(true)}
            className="text-lg font-display font-black tracking-tight cursor-pointer hover:text-accent transition-colors"
          >
            {projectName}
          </h1>
        )}
        {isDirty && (
          <div className="flex items-center gap-1 text-[9px] font-black uppercase text-warning bg-warning/10 px-2 py-0.5 rounded-full border border-warning/20">
            <span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
            Unsaved
          </div>
        )}
      </div>

      <div className="flex-1 flex justify-center">
        {audioStatus !== 'running' && (
          <button
            onClick={handleResumeAudio}
            className="bg-warning text-black text-[10px] font-black px-4 py-1.5 rounded-full animate-bounce shadow-xl flex items-center gap-2"
          >
            <Activity size={12} /> ACTIVATE SOUND
          </button>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {lastSaved && (
          <span className="text-[10px] text-white/30 font-medium hidden sm:inline">
            Saved {new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <DriveAuth />
        <button
          onClick={() => setShowSettings(true)}
          className="p-2.5 rounded-xl glass hover:bg-white/10 transition-all text-white/60 hover:text-white"
        >
          <Settings size={20} />
        </button>
      </div>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  )
}
