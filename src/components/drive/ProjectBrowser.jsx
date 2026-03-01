import { useState, useEffect, useCallback } from 'react'
import {
  FolderOpen,
  Plus,
  Save,
  X,
  Clock,
  Calendar,
  FileMusic,
  ChevronRight,
  Database,
  Search,
  Share2
} from 'lucide-react'
import { useProjectStore } from '../../store/projectStore'
import { listProjects, loadProject, saveProject } from '../../services/driveService'
import { persistenceService } from '../../services/persistenceService'

export default function ProjectBrowser() {
  const {
    setShowProjectBrowser, accessToken, loadProject: loadProjectState,
    serializeProject, setDriveFileId, driveFileId, projectName,
    setLoading, setError, resetProject,
  } = useProjectStore()

  const [files, setFiles] = useState([])
  const [loading, setLocalLoading] = useState(true)
  const [hasCache, setHasCache] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchFiles = useCallback(async () => {
    if (!accessToken) return
    setLocalLoading(true)
    try {
      const list = await listProjects(accessToken)
      setFiles(list)
      const cached = await persistenceService.getAudio('last_primary_performance')
      setHasCache(!!cached)
    } catch (err) {
      setError('Failed to list projects: ' + err.message)
    }
    setLocalLoading(false)
  }, [accessToken, setError])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  const handleOpen = async (fileId) => {
    setLoading(true, 'Opening your master project...')
    try {
      const data = await loadProject(accessToken, fileId)
      loadProjectState(data)
      setDriveFileId(fileId)
      setShowProjectBrowser(false)
    } catch (err) {
      setError('Failed to open project: ' + err.message)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setLoading(true, 'Securing project to Drive...')
    try {
      const data = serializeProject()
      const result = await saveProject(accessToken, data, driveFileId)
      setDriveFileId(result.id)
      useProjectStore.setState({ isDirty: false, lastSaved: new Date().toISOString() })
      fetchFiles()
    } catch (err) {
      setError('Failed to save project: ' + err.message)
    }
    setLoading(false)
  }

  const handleNew = () => {
    resetProject()
    setShowProjectBrowser(false)
  }

  const filteredFiles = files.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleShare = async (e, file) => {
    e.stopPropagation()
    const shareData = {
      title: 'Smart Memos Studio - ' + file.name.replace('.sms', ''),
      text: `Escucha mi nueva creación musical: "${file.name.replace('.sms', '')}" gestionada con Smart Memos Studio.`,
      url: window.location.href, // Simplified for now
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareData.text + " " + shareData.url)
        alert('Enlace y descripción copiados al portapapeles ✨')
      }
    } catch (err) {
      console.log('Share error:', err)
    }
  }

  return (
    <div className="fixed inset-0 bg-[#050508]/80 backdrop-blur-2xl flex items-center justify-center z-[100] animate-in fade-in duration-300">
      <div className="w-full h-full md:w-[600px] md:h-[80vh] md:rounded-[40px] glass-dark flex flex-col overflow-hidden relative border-white/5">

        {/* Header */}
        <div className="px-6 pt-8 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display font-black tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              LIBRARY
            </h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mt-1">Your Recordings & Projects</p>
          </div>
          <button
            onClick={() => setShowProjectBrowser(false)}
            className="w-10 h-10 rounded-full glass flex items-center justify-center text-white/40 hover:text-white transition-all shadow-xl"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search & Actions */}
        <div className="px-6 py-4 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
            <input
              type="text"
              placeholder="Search library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm text-white placeholder:text-white/10 focus:border-accent/40 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleNew}
              className="flex-1 glass py-4 rounded-2xl flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/10 transition-all border-white/5"
            >
              <Plus size={16} /> New Stage
            </button>
            <button
              onClick={handleSave}
              className="flex-1 bg-accent/20 border border-accent/20 py-4 rounded-2xl flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest text-accent hover:bg-accent/30 transition-all shadow-lg shadow-accent/5"
            >
              <Save size={16} /> Save Active
            </button>
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-8 space-y-6 no-scrollbar">

          {/* Recovery Section */}
          {hasCache && (
            <div className="space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-success flex items-center gap-2">
                <Database size={12} /> Auto-Recovery
              </h3>
              <div className="glass p-4 rounded-3xl border-success/20 bg-success/5 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-success/20 flex items-center justify-center text-success">
                      <FileMusic size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-black text-white/90">Last Session Backup</div>
                      <div className="text-[10px] font-medium text-success/60">Ready to restore</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      resetProject();
                      setShowProjectBrowser(false);
                    }}
                    className="btn-primary py-2 px-4 rounded-xl text-[10px]"
                  >
                    RESTORE
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Project List */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-white/30 flex items-center gap-2">
              <FolderOpen size={12} /> Google Drive
            </h3>

            {loading ? (
              <div className="py-20 flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Syncing Cloud...</span>
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="py-20 flex flex-col items-center text-center opacity-30">
                <FileMusic size={40} className="mb-4" />
                <p className="text-xs font-medium">Your library is quiet...<br />Start a recording to fill it.</p>
              </div>
            ) : (
              filteredFiles.map((file) => (
                <button
                  key={file.id}
                  onClick={() => handleOpen(file.id)}
                  className={`group w-full glass p-4 rounded-3xl flex items-center gap-4 hover:bg-white/10 hover:border-white/20 transition-all text-left ${driveFileId === file.id ? 'ring-2 ring-accent/50 bg-accent/5' : 'border-white/5'
                    }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${driveFileId === file.id ? 'bg-accent text-white' : 'bg-white/5 text-white/40'
                    }`}>
                    <FileMusic size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-base font-display font-black text-white/90 truncate group-hover:text-accent transition-colors">
                      {file.name.replace('.sms', '')}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1 text-[9px] font-bold text-white/30 uppercase">
                        <Calendar size={10} /> {new Date(file.modifiedTime).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1 text-[9px] font-bold text-white/30 uppercase">
                        <Clock size={10} /> {new Date(file.modifiedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleShare(e, file)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white/20 hover:text-accent hover:bg-white/5 transition-all"
                    >
                      <Share2 size={16} />
                    </button>
                    <ChevronRight size={18} className="text-white/20 group-hover:text-white transition-all transform group-hover:translate-x-1" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="p-6 bg-white/5 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Cloud Connected</span>
          </div>
          <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">
            {files.length} PROJECTS
          </span>
        </div>
      </div>
    </div>
  )
}
