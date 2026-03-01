import { useProjectStore } from '../../store/projectStore'

export default function NotesPanel() {
    const { lyrics, setLyrics } = useProjectStore()

    return (
        <div className="flex flex-col h-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold font-display tracking-tight">Lyric Lab</h2>
                    <p className="text-xs text-white/40 uppercase tracking-widest font-bold">Draft your next hit</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-[10px] font-mono text-white/30">Auto-saving to project</span>
                </div>
            </div>

            <div className="flex-1 relative group">
                <textarea
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    placeholder="Start writing lyrics, song ideas, or structural notes here..."
                    className="w-full h-full bg-surface-800/50 border border-surface-600 rounded-2xl p-6 text-lg text-white/90 placeholder:text-white/10 outline-none focus:border-accent/50 focus:bg-surface-800 transition-all resize-none font-serif leading-relaxed"
                />
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex flex-col gap-2">
                        <button className="p-2 rounded-lg bg-surface-700 hover:bg-surface-600 transition-colors" title="AI Magic (Coming Soon)">✨</button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div className="bg-surface-800/30 border border-surface-600/50 p-4 rounded-xl flex flex-col items-center justify-center gap-1">
                    <span className="text-xl">📊</span>
                    <span className="text-[10px] font-bold text-white/40 uppercase">Words</span>
                    <span className="text-lg font-bold font-mono">{lyrics.trim() ? lyrics.trim().split(/\s+/).length : 0}</span>
                </div>
                <div className="bg-surface-800/30 border border-surface-600/50 p-4 rounded-xl flex flex-col items-center justify-center gap-1">
                    <span className="text-xl">⏱️</span>
                    <span className="text-[10px] font-bold text-white/40 uppercase">Reading Time</span>
                    <span className="text-lg font-bold font-mono">
                        {Math.ceil((lyrics.trim() ? lyrics.trim().split(/\s+/).length : 0) / 200)}m
                    </span>
                </div>
                <div className="bg-surface-800/30 border border-surface-600/50 p-4 rounded-xl flex flex-col items-center justify-center gap-1">
                    <span className="text-xl">🎼</span>
                    <span className="text-[10px] font-bold text-white/40 uppercase">Structure</span>
                    <span className="text-lg font-bold font-mono">
                        {lyrics.split('\n\n').filter(Boolean).length} Sections
                    </span>
                </div>
            </div>
        </div>
    )
}
