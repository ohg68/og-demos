import { useState } from 'react'
import { useProjectStore } from '../../store/projectStore'
import { exportWAV, exportMP3, exportMIDI, exportProjectJSON, downloadBlob } from '../../services/exportService'

const EXPORT_OPTIONS = [
  { id: 'wav', label: 'Mixdown (WAV)', desc: 'Full project audio mix', icon: '🔈', ext: '.wav' },
  { id: 'mp3', label: 'Mixdown (MP3)', desc: 'Compressed mix for sharing', icon: '🎵', ext: '.mp3' },
  { id: 'stems', label: 'Stems (WAV)', desc: 'Export each track separately', icon: '🎚️', ext: '.zip/wav' },
  { id: 'midi', label: 'Melody (MIDI)', desc: 'Notes as MIDI sequence', icon: '🎹', ext: '.mid' },
  { id: 'project', label: 'Project Data', desc: 'Raw project JSON file', icon: '📁', ext: '.sms.json' },
]

export default function ExportModal() {
  const { setShowExportModal, tracks, bpm, quantizedMelody, projectName, serializeProject, setError } = useProjectStore()
  const [exporting, setExporting] = useState(false)
  const [bitrate, setBitrate] = useState(192) // default to 192kbps

  const handleExport = async (type) => {
    setExporting(true)
    try {
      const duration = Math.max(10, ...tracks.map((t) => t.audioBuffer?.duration || 10))

      switch (type) {
        case 'wav': {
          const blob = await exportWAV(tracks, bpm, duration)
          downloadBlob(blob, `${projectName}.wav`)
          break
        }
        case 'mp3': {
          const blob = await exportMP3(tracks, bpm, duration, bitrate)
          downloadBlob(blob, `${projectName}.mp3`)
          break
        }
        case 'stems': {
          for (const track of tracks) {
            if (track.audioBuffer) {
              const blob = await exportWAV([track], bpm, track.audioBuffer.duration)
              downloadBlob(blob, `${projectName}_ST_ ${track.name.replace(/\s+/g, '_')}.wav`)
            }
          }
          break
        }
        case 'midi': {
          const blob = exportMIDI(quantizedMelody || [], bpm, projectName)
          downloadBlob(blob, `${projectName}.mid`)
          break
        }
        case 'project': {
          const data = serializeProject()
          const blob = exportProjectJSON(data)
          downloadBlob(blob, `${projectName}.sms.json`)
          break
        }
      }
    } catch (err) {
      setError('Export failed: ' + err.message)
    }
    setExporting(false)
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-surface-800 border border-surface-600 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-surface-600 flex items-center justify-between bg-surface-700/50">
          <h2 className="text-xl font-bold font-display">Export Studio</h2>
          <button onClick={() => setShowExportModal(false)} className="text-white/40 hover:text-white transition-colors">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* MP3 Quality Settings - Only show relevant info or context */}
          <section className="bg-surface-900/50 p-3 rounded-xl border border-surface-600 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-white/40 uppercase tracking-widest px-1">
              <span>MP3 Quality</span>
              <span className="text-accent">{bitrate} kbps</span>
            </div>
            <div className="flex gap-1">
              {[128, 192, 320].map((b) => (
                <button
                  key={b}
                  onClick={() => setBitrate(b)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${bitrate === b ? 'bg-accent text-white' : 'bg-surface-700 text-white/40 hover:bg-surface-600'
                    }`}
                >
                  {b < 192 ? 'Standard' : b < 320 ? 'High' : 'Ultra'}
                </button>
              ))}
            </div>
          </section>

          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
            {EXPORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleExport(opt.id)}
                disabled={exporting}
                className="w-full bg-surface-700/50 border border-surface-600 p-3 rounded-xl flex items-center gap-4 hover:border-accent hover:bg-surface-700 transition-all disabled:opacity-50 text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-surface-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  {opt.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-white">{opt.label}</div>
                  <div className="text-[10px] text-white/40 truncate">{opt.desc}</div>
                </div>
                <div className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                  {opt.ext}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 bg-surface-700/30 border-t border-surface-600 flex items-center justify-between">
          <p className="text-[10px] text-white/30 italic max-w-[180px]">
            {exporting ? 'Processing audio pipeline...' : 'Ready to bounce your project.'}
          </p>
          {exporting ? (
            <div className="flex items-center gap-2 text-accent">
              <div className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              <span className="text-xs font-bold animate-pulse">Exporting...</span>
            </div>
          ) : (
            <button
              onClick={() => setShowExportModal(false)}
              className="text-xs font-bold text-white/60 hover:text-white transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
