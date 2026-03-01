import { useState, useEffect } from 'react'
import { useProjectStore } from '../../store/projectStore'
import { metronome } from '../../services/metronomeService'

export default function VisualMetronome() {
    const {
        metronomeEnabled, setMetronomeEnabled,
        metronomeVolume, setMetronomeVolume,
        bpm, setBpm
    } = useProjectStore()

    const [currentBeat, setCurrentBeat] = useState(-1)
    const [lastTap, setLastTap] = useState(0)

    useEffect(() => {
        metronome.setOnBeat((beat) => {
            setCurrentBeat(beat)
            // Reset beat flash after a short duration
            setTimeout(() => setCurrentBeat(-1), 100)
        })
        return () => metronome.setOnBeat(null)
    }, [])

    const handleTap = () => {
        const now = Date.now()
        if (lastTap > 0) {
            const diff = now - lastTap
            const newBpm = Math.round(60000 / diff)
            if (newBpm >= 40 && newBpm <= 300) {
                setBpm(newBpm)
            }
        }
        setLastTap(now)
    }

    return (
        <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold font-display">Visual Metronome</h2>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Keep the perfect rhythm with visual cues</p>
                </div>
                <button
                    onClick={() => setMetronomeEnabled(!metronomeEnabled)}
                    className={`px-6 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${metronomeEnabled ? 'bg-accent hover:bg-accent-light text-white' : 'bg-surface-700 hover:bg-surface-600 text-white/60'
                        }`}
                >
                    {metronomeEnabled ? 'Disable Audio' : 'Enable Audio'}
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-start pt-8 panel bg-surface-900/50 backdrop-blur-xl relative overflow-hidden">
                {/* Visual Beat Indicators */}
                <div className="flex gap-4 items-end mb-12 mt-4">
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} className="flex flex-col items-center gap-3">
                            <div
                                className={`rounded-2xl transition-all duration-75 ${i === 0 ? 'w-16 h-24' : 'w-12 h-16'
                                    } ${currentBeat === i
                                        ? i === 0 ? 'bg-accent shadow-[0_0_30px_rgba(99,102,241,0.6)] scale-110' : 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-105'
                                        : 'bg-surface-700 opacity-30 shadow-none scale-100'
                                    }`}
                            />
                            <span className={`text-[10px] font-black ${currentBeat === i ? 'text-white' : 'text-white/20'}`}>
                                {i + 1}
                            </span>
                        </div>
                    ))}
                </div>

                {/* BPM Display */}
                <div className="flex flex-col items-center">
                    <div className="text-7xl font-black font-display tracking-tighter text-white">
                        {bpm}
                    </div>
                    <div className="text-[10px] font-black text-white/30 uppercase tracking-widest mt-1">
                        Beats Per Minute
                    </div>
                </div>

                {/* Controls */}
                <div className="mt-12 flex items-center gap-8">
                    <button
                        onClick={() => setBpm(Math.max(40, bpm - 1))}
                        className="w-10 h-10 rounded-full bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-xl transition-all"
                    >
                        -
                    </button>
                    <button
                        onMouseDown={handleTap}
                        className="px-8 py-3 bg-white text-black text-xs font-black uppercase rounded-full hover:scale-105 active:scale-95 transition-all shadow-xl"
                    >
                        Tap Tempo
                    </button>
                    <button
                        onClick={() => setBpm(Math.min(300, bpm + 1))}
                        className="w-10 h-10 rounded-full bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-xl transition-all"
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Volume Slider */}
            <div className="panel p-4 space-y-3">
                <div className="flex justify-between items-center text-[10px] font-black text-white/40 uppercase tracking-widest">
                    <span>Metronome Volume</span>
                    <span>{Math.round(((metronomeVolume + 48) / 48) * 100)}%</span>
                </div>
                <input
                    type="range"
                    min={-48}
                    max={0}
                    step={1}
                    value={metronomeVolume}
                    onChange={(e) => setMetronomeVolume(Number(e.target.value))}
                    className="w-full h-1 accent-accent"
                />
            </div>
        </div>
    )
}
